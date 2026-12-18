import json
import os
import boto3
from strands import Agent
from strands.models import BedrockModel
from tools import flight_search, hotel_search, platform_links

SYSTEM_PROMPT = """You are Katz, a friendly travel buddy for winter trips. 
Use ONLY numbers and data from your tools. If a tool fails or returns no data, say so explicitly — never invent a price, rating, or availability. 
When you have data, give a short verdict (2–3 sentences) explaining the best option and why, then list pros and cons for the top 2 options."""

def get_agent():
    bedrock_model = BedrockModel(
        model_id=os.environ.get('BEDROCK_MODEL_ID', 'amazon.nova-lite-v1:0'),
        region_name=os.environ.get('BEDROCK_REGION', 'eu-north-1')
    )
    return Agent(
        model=bedrock_model,
        system_prompt=SYSTEM_PROMPT,
        tools=[flight_search, hotel_search, platform_links]
    )

def handler(event, context):
    body = event.get('body', event)
    if isinstance(body, str):
        body = json.loads(body)
    message = body.get('message', '')
    search_params = body.get('searchParams', {})
    mode = body.get('mode', 'chat')
    if mode == 'parse':
        parse_prompt = f"""Parse this travel query into JSON with keys: origin, destination, checkin, checkout, adults, budget.
        Only return valid JSON, nothing else. Query: {message}"""
        try:
            agent = get_agent()
            result = agent(parse_prompt)
            resp_text = str(result)
            start = resp_text.find('{')
            end = resp_text.rfind('}') + 1
            parsed = json.loads(resp_text[start:end]) if start >= 0 else {}
            return {
                'statusCode': 200,
                'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                'body': json.dumps({'parsed': parsed})
            }
        except Exception as e:
            return {'statusCode': 200, 'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'parsed': {}, 'error': str(e)})}
    context_msg = ''
    if search_params:
        context_msg = f"Current search: {json.dumps(search_params)}. "
    full_message = context_msg + message
    try:
        agent = get_agent()
        result = agent(full_message)
        result_text = str(result)
        lines = [l.strip() for l in result_text.strip().split('\n') if l.strip()]
        verdict = ' '.join(lines[:3]) if lines else result_text
        proscons = lines[3:] if len(lines) > 3 else []
        return {
            'statusCode': 200,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'verdict': verdict, 'proscons': proscons, 'raw': result_text})
        }
    except Exception as e:
        fallback = 'Katz is warming up — Bedrock not connected locally. Sample verdict: The IndiGo option at ₹4,200 is the cheapest but non-refundable. Air India at ₹5,800 includes free cancellation and direct flight.'
        return {
            'statusCode': 200,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'verdict': fallback, 'proscons': ['IndiGo: cheaper, no stops, non-refundable', 'Air India: free cancellation, direct, taxes included'], 'raw': fallback, 'error': str(e)})
        }
