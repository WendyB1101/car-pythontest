import requests
from bs4 import BeautifulSoup
import json
import schedule
import time

ENCAR_URL = "https://www.encar.com/cars/used/"  # Example URL
OUTPUT_FILE = "cars.json"

def scrape_encar():
    cars = []
    response = requests.get(ENCAR_URL)
    soup = BeautifulSoup(response.text, "html.parser")
    listings = soup.select(".car-item")  # Update according to actual ENCAR HTML

    for item in listings:
        try:
            brand = item.select_one(".brand").text.strip()
            model = item.select_one(".model").text.strip()
            year = item.select_one(".year").text.strip()
            mileage = item.select_one(".mileage").text.strip()
            price = item.select_one(".price").text.strip()
            photo = item.select_one("img")["src"]
            link = item.select_one("a")["href"]
            if not link.startswith("http"):
                link = "https://www.encar.com" + link

            cars.append({
                "brand": brand,
                "model": model,
                "year": year,
                "mileage": mileage,
                "price": price,
                "photo": photo,
                "link": link
            })
        except Exception:
            continue

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(cars, f, ensure_ascii=False, indent=2)
    print(f"Scraped {len(cars)} cars.")

# Schedule daily scraping at 2 AM
schedule.every().day.at("02:00").do(scrape_encar)

if __name__ == "__main__":
    scrape_encar()
    while True:
        schedule.run_pending()
        time.sleep(60)