from langgraph.graph import StateGraph, END

from app.agent.attending_doctor import attending_doctor_node
from app.agent.medical_examiner import medical_examiner_node
from app.agent.memory import init_memory_system, get_short_term_memory, get_long_term_memory
from app.agent.pharmacist import pharmacist_node
from app.agent.state import MedicalAgentState
from app.agent.supervisor import supervisor_node


# 创建智能体系统入口
def create_medical_agent_system():
    init_memory_system()

    checkpointer = get_short_term_memory()

    store = get_long_term_memory()

    builder = StateGraph(MedicalAgentState)

    print("===智能体系统1===")

    builder.add_node("supervisor",supervisor_node)
    builder.add_node("medical_examiner", medical_examiner_node)
    builder.add_node("attending_doctor", attending_doctor_node)
    builder.add_node("pharmacist", pharmacist_node)

    builder.set_entry_point("supervisor")
    print("===智能体系统2===")

    builder.add_conditional_edges(
        "supervisor",
        lambda state:state.get("next","__end__"),
        {
            "medical_examiner":"medical_examiner",
            "attending_doctor":"attending_doctor",
            "pharmacist":"pharmacist",
            "__end__":END
        }
    )

    print("===智能体系统3===")
    builder.add_edge("medical_examiner",END)
    builder.add_edge("attending_doctor", END)
    builder.add_edge("pharmacist", END)

    graph = builder.compile(checkpointer=checkpointer,store=store)

    return graph