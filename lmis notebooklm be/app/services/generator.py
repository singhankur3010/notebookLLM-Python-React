from app.services.llm import generate_structured_json
from typing import Dict, Any

def generate_infographic_data(context: str, topic: str = "main document summary") -> Dict[str, Any]:
    """
    Constructs a structured JSON representation for an infographic with multiple chart-friendly datasets.
    """
    prompt = f"""
    Generate a JSON structured infographic data based on the provided context:
    Context: {context[:5000]}
    
    The JSON schema must exactly match this format:
    {{
      "title": "Document Insights at a Glance",
      "subtitle": "Key metrics and findings",
      "keyMetrics": [
        {{
          "id": "1",
          "icon": "📊",
          "title": "Data Points",
          "value": "2,847",
          "description": "Short description",
          "trend": "up",
          "color": "#58A6FF"
        }}
      ],
      "chartData": [
        {{ "name": "Category A", "value": 400, "color": "#58A6FF" }},
        {{ "name": "Category B", "value": 300, "color": "#3FB950" }}
      ],
      "trendData": [
        {{ "date": "Point 1", "value": 10 }},
        {{ "date": "Point 2", "value": 25 }}
      ]
    }}
    - keyMetrics: 4-6 items with icons, values (can be strings like '94%'), and trends ('up', 'down', 'neutral').
    - chartData: 4-8 items for a Bar or Pie chart (name and numeric value).
    - trendData: 5-10 items for a Line or Area chart representing progression or conceptual breakdown.
    Return valid JSON only.
    """
    return generate_structured_json(prompt)

def generate_mindmap_data(context: str) -> Dict[str, Any]:
    """
    Constructs a hierarchical JSON for a mindmap with deeper nodes.
    """
    prompt = f"""
    Generate a hierarchical JSON mindmap based on the provided context:
    Context: {context[:5000]}
    
    The JSON schema must exactly match this format:
    {{
      "root": {{
        "id": "root",
        "label": "Central Topic",
        "type": "root",
        "children": [
          {{
            "id": "n1",
            "label": "Subtopic Label",
            "type": "branch",
            "children": [
              {{ "id": "n1a", "label": "Detail Node", "type": "leaf" }}
            ]
          }}
        ]
      }}
    }}
    - Ensure nodes are deeply nested where appropriate (at least 2-3 levels).
    - Each node id must be unique.
    - Return valid JSON only.
    """
    return generate_structured_json(prompt)


