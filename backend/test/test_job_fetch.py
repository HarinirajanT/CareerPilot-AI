import pytest

from app.services import job_fetch


@pytest.mark.parametrize("address", ["127.0.0.1", "10.0.0.5", "169.254.169.254", "::1", "::ffff:127.0.0.1"])
def test_private_addresses_are_refused(address):
    assert not job_fetch.is_public(address)


@pytest.mark.parametrize("url", ["file:///etc/passwd", "http://127.0.0.1/", "http://example.com:22/"])
def test_unsafe_links_are_refused(url):
    with pytest.raises(job_fetch.FetchError):
        job_fetch.download(url)
