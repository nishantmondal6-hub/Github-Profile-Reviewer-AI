import requests

base_url = "https://api.github.com/users/"

def get_user_info(name):
    url = f"{base_url}{name}"
    response = requests.get(url)
    print(response.json())

user_name = "nishantmondal6-hub"
get_user_info(user_name)  