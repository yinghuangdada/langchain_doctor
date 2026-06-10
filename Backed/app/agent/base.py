from langchain_openai import ChatOpenAI

from config.settings import settings


# 模型初始化
def get_model():
    return ChatOpenAI(
        model="qwen3.5-plus",
        api_key=settings.DASHSCOPE_API_KEY,
        base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
        temperature=0.3
    )