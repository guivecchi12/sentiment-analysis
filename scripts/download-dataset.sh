#!/bin/bash
# Downloads the Twitter US Airline Sentiment dataset from Kaggle
# Requires: kaggle CLI (pip install kaggle) and ~/.kaggle/kaggle.json

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DATA_DIR="$SCRIPT_DIR/../data"

if [ -f "$DATA_DIR/Tweets.csv" ]; then
  echo "Tweets.csv already exists in data/"
  exit 0
fi

echo "Downloading Twitter US Airline Sentiment dataset..."
kaggle datasets download -d crowdflower/twitter-airline-sentiment -p "$DATA_DIR" --unzip

if [ -f "$DATA_DIR/Tweets.csv" ]; then
  echo "Download complete! File saved to data/Tweets.csv"
else
  echo "Error: Download failed. Please download manually from:"
  echo "https://www.kaggle.com/datasets/crowdflower/twitter-airline-sentiment"
  echo "Place Tweets.csv in the data/ directory."
  exit 1
fi
