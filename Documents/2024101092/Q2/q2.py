import json
import requests
import csv
import os

# Base URL for raw JSON files on GitHub
base_url = "https://raw.githubusercontent.com/sharmadhiraj/free-json-datasets/master/datasets/"

# List of JSON files to fetch (without ".json" extension)
jsons = [
    "nepse-listed-companies-2021",
    "nobel-prize-winners-by-year",
    "oscar-best-picture-award-winners",
    "premier-league-points-table",
    "world-population-by-country-2020"
]

# Output CSV file (should already exist)
output_file = "output.csv"

# Open CSV file in append mode
with open(output_file, mode="a", newline="", encoding="utf-8") as csvfile:
    writer = csv.writer(csvfile)
    # Process each JSON file
    for file in jsons:
        url = base_url + file + ".json"  # Construct full URL
        response = requests.get(url)

        
        data = response.json()

        # Write data to CSV
        for index, item in enumerate(data):
                if isinstance(item, dict):  # If item is a dictionary
                    for key, value in item.items():
                        writer.writerow([file, index, key, value])
                        print(f"Writing to CSV: {file}  {index}  {key} {value}")  
                else:  # If item is a simple list value
                    writer.writerow([file, index, "Value", item])
                    print(f"Writing to CSV: {file}  {index}   {item}")
