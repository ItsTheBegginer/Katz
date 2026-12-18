import boto3
import json
import os

lambda_client = boto3.client('lambda', region_name=os.environ.get('AWS_REGION', 'ap-south-1'))

def _invoke(fn_name: str, payload: dict) -> dict:
    res = lambda_client.invoke(
        FunctionName=fn_name,
        InvocationType='RequestResponse',
        Payload=json.dumps({'body': json.dumps(payload)}).encode()
    )
    decoded = json.loads(res['Payload'].read())
    return json.loads(decoded.get('body', '{}'))

def flight_search(origin: str, destination: str, date: str, adults: int = 1) -> dict:
    """Search for flights from origin to destination on date for given number of adults."""
    fn = os.environ.get('FLIGHT_FETCHER_FN', 'KatzFlightFetcher')
    try:
        return _invoke(fn, {'origin': origin, 'destination': destination, 'date': date, 'adults': adults})
    except Exception as e:
        return {'error': str(e), 'flights': []}

def hotel_search(city: str, checkin: str, checkout: str, adults: int = 1) -> dict:
    """Search for hotels in city from checkin to checkout for given number of adults."""
    fn = os.environ.get('HOTEL_FETCHER_FN', 'KatzHotelFetcher')
    try:
        return _invoke(fn, {'city': city, 'checkin': checkin, 'checkout': checkout, 'adults': adults})
    except Exception as e:
        return {'error': str(e), 'hotels': []}

def platform_links(type: str, origin: str = '', destination: str = '', date: str = '',
                  city: str = '', checkin: str = '', checkout: str = '', adults: int = 1) -> dict:
    """Get booking platform deep links for flights or hotels."""
    fn = os.environ.get('LINK_BUILDER_FN', 'KatzLinkBuilder')
    params = {'type': type, 'origin': origin, 'destination': destination, 'date': date,
              'city': city or destination, 'checkin': checkin, 'checkout': checkout, 'adults': adults}
    try:
        return _invoke(fn, params)
    except Exception as e:
        return {'error': str(e)}
