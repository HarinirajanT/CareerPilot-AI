from app.ai.llm_client import client


models = client.models.list()

print("\nAvailable models:\n")

for model in models.data:
    print(model.id)