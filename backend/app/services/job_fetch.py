"""
Reads a job page from a link the user pasted.

The server fetches an address chosen by a user, so it must never be usable to
reach private machines: only public IP addresses on ports 80 and 443 are
allowed, every redirect is checked again, and the checked IP is the one dialled.
No AI is used here.
"""

import http.client
import ipaddress
import json
import re
import socket
import ssl
import time
from html.parser import HTMLParser
from urllib.parse import quote, urljoin, urlsplit

MAX_BYTES = 1_500_000
MAX_REDIRECTS = 4
TIME_LIMIT = 15
NAT64 = ipaddress.ip_network("64:ff9b::/96")
CLOSED = re.compile(
    r"no longer accepting applications|this job has expired|position has been filled|job is no longer available",
    re.IGNORECASE,
)
PASTE_INSTEAD = "Copy the description from the page and paste it here instead."


class FetchError(Exception):
    """The message is safe to show to the user."""


def is_public(address: str) -> bool:
    ip = ipaddress.ip_address(address.split("%")[0])
    if ip.version == 6:
        if ip.ipv4_mapped:
            ip = ip.ipv4_mapped
        elif ip.sixtofour or ip.teredo or ip in NAT64:
            return False
    return ip.is_global and not ip.is_multicast


def resolve(host: str, port: int) -> str:
    try:
        found = [info[4][0] for info in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)]
    except (OSError, UnicodeError) as exc:
        raise FetchError("That web address could not be found.") from exc
    if not found or not all(is_public(address) for address in found):
        raise FetchError("That link is not a public web page.")
    return found[0]


class _Pinned(http.client.HTTPConnection):
    """Connects to the IP that was checked, while keeping the real host name."""

    def __init__(self, host: str, port: int, ip: str, secure: bool):
        super().__init__(host, port, timeout=8)
        self.ip, self.secure = ip, secure
        self.default_port = 443 if secure else 80

    def connect(self):
        sock = socket.create_connection((self.ip, self.port), self.timeout)
        if self.secure:
            sock = ssl.create_default_context().wrap_socket(sock, server_hostname=self.host)
        self.sock = sock


def download(url: str) -> str:
    deadline = time.monotonic() + TIME_LIMIT
    for _ in range(MAX_REDIRECTS + 1):
        try:
            parts = urlsplit(url)
            port = parts.port
        except ValueError as exc:
            raise FetchError("That is not a valid web link.") from exc
        if parts.scheme not in ("http", "https") or not parts.hostname or parts.username:
            raise FetchError("Paste a link that starts with http:// or https://")
        secure = parts.scheme == "https"
        port = port or (443 if secure else 80)
        if port not in (80, 443):
            raise FetchError("That link is not a public web page.")

        connection = _Pinned(parts.hostname, port, resolve(parts.hostname, port), secure)
        path = quote(parts.path or "/", safe="/%:@!$&'()*+,;=-._~")
        if parts.query:
            path += "?" + quote(parts.query, safe="=&%:@!$'()*+,;/?-._~")
        try:
            connection.request("GET", path, headers={
                "User-Agent": "CareerPilot/1.0 (job description reader)",
                "Accept": "text/html,text/plain",
                "Accept-Encoding": "identity",
            })
            response = connection.getresponse()
            if response.status in (301, 302, 303, 307, 308) and response.getheader("Location"):
                url = urljoin(url, response.getheader("Location"))
                continue
            kind = response.getheader("Content-Type", "")
            if response.status != 200 or not ("text/html" in kind or "text/plain" in kind):
                raise FetchError(f"That site did not share the page. {PASTE_INSTEAD}")
            body = bytearray()
            while len(body) < MAX_BYTES and time.monotonic() < deadline:
                chunk = response.read1(65536)
                if not chunk:
                    break
                body += chunk
            charset = response.headers.get_content_charset() or "utf-8"
            try:
                return body.decode(charset, "replace")
            except LookupError:
                return body.decode("utf-8", "replace")
        except (OSError, http.client.HTTPException, ValueError) as exc:
            raise FetchError(f"That page could not be read. {PASTE_INSTEAD}") from exc
        finally:
            connection.close()
    raise FetchError(f"That link redirects too many times. {PASTE_INSTEAD}")


class _Page(HTMLParser):
    SKIP = {"script", "style", "noscript", "svg", "nav", "footer", "header", "form", "select"}
    BREAK = {"p", "br", "li", "div", "h1", "h2", "h3", "h4", "tr", "ul", "ol", "section"}

    def __init__(self):
        super().__init__()
        self.text: list[str] = []
        self.data: list[str] = []
        self.title = ""
        self._skip = 0
        self._json = False
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        if tag == "script" and dict(attrs).get("type") == "application/ld+json":
            self._json = True
            self.data.append("")
        if tag in self.SKIP:
            self._skip += 1
        elif tag == "title":
            self._in_title = True
        elif tag in self.BREAK:
            self.text.append("\n")

    def handle_endtag(self, tag):
        if tag == "script":
            self._json = False
        if tag in self.SKIP:
            self._skip = max(0, self._skip - 1)
        elif tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._json:
            self.data[-1] += data
        elif self._in_title:
            self.title += data
        elif not self._skip:
            self.text.append(data)


def _plain(html: str) -> tuple[str, "_Page"]:
    page = _Page()
    page.feed(html)
    lines = (" ".join(line.split()) for line in "".join(page.text).split("\n"))
    return "\n".join(line for line in lines if line), page


def _job_posting(node):
    """Many job sites describe the job in a JobPosting block meant for search engines."""
    if isinstance(node, list):
        return next((found for found in map(_job_posting, node) if found), None)
    if isinstance(node, dict):
        kind = node.get("@type")
        if kind == "JobPosting" or (isinstance(kind, list) and "JobPosting" in kind):
            return node
        return _job_posting(node.get("@graph", []))
    return None


def _first(value):
    return value[0] if isinstance(value, list) and value else value


def _text(value) -> str:
    return value.strip() if isinstance(value, str) else ""


def parse(html: str) -> dict:
    body, page = _plain(html)
    job = None
    for block in page.data:
        try:
            job = _job_posting(json.loads(block))
        except (ValueError, RecursionError):
            continue
        if job:
            break
    job = job or {}

    description = _plain(_text(job.get("description")))[0] or body
    company = _first(job.get("hiringOrganization"))
    place = _first(job.get("jobLocation"))
    address = place.get("address") if isinstance(place, dict) else None
    deadline = _text(job.get("validThrough"))[:10]

    if len(description) < 200:
        raise FetchError(f"That site does not share the job description. {PASTE_INSTEAD}")
    return {
        "role": (_text(job.get("title")) or " ".join(page.title.split()))[:150],
        "company": _text(company.get("name") if isinstance(company, dict) else company)[:150],
        "location": _text(address.get("addressLocality") if isinstance(address, dict) else "")[:150],
        "deadline": deadline if re.fullmatch(r"\d{4}-\d{2}-\d{2}", deadline) else "",
        "description": description[:12000],
        "closed": bool(CLOSED.search(body)),
    }


def read_job(url: str) -> dict:
    return parse(download(url))
