from flask import Flask, request, jsonify
import psycopg2
from fuzzywuzzy import process
from sentence_transformers import SentenceTransformer, util
import torch
import pickle
import os

app = Flask(__name__)

# ---------------- DATABASE CONNECTION ---------------- #
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="pharmacy",
        user="postgres",
        password="your_password"
    )

# ---------------- LOAD MEDICINE LIST ---------------- #
def load_medicines():
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute("SELECT name FROM medicines")
    medicines = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()
    return medicines

medicine_list = load_medicines()

# ---------------- LOAD MODELS ---------------- #

# ⚡ Fast model (MiniLM)
mini_model = SentenceTransformer("all-MiniLM-L6-v2")

# 🔬 Accurate model (BioBERT)
try:
    bio_model = SentenceTransformer("pritamdeka/BioBERT-mnli-snli-scinli-scitail-mednli-stsb")
    print("BioBERT loaded")
except:
    bio_model = None
    print("⚠ BioBERT not available")

# ---------------- PRECOMPUTE EMBEDDINGS ---------------- #
EMBEDDING_FILE = "mini_embeddings.pkl"

if os.path.exists(EMBEDDING_FILE):
    mini_embeddings = pickle.load(open(EMBEDDING_FILE, "rb"))
    print("MiniLM embeddings loaded from file")
else:
    mini_embeddings = mini_model.encode(medicine_list, convert_to_tensor=True)
    pickle.dump(mini_embeddings, open(EMBEDDING_FILE, "wb"))
    print("MiniLM embeddings computed and saved")

# ---------------- CACHE ---------------- #
cache = {}

# ---------------- FETCH DETAILS ---------------- #
def get_medicine_details(name):
    conn = get_db_connection()
    cur = conn.cursor()

    cur.execute(
        "SELECT name, stock, location FROM medicines WHERE name = %s",
        (name,)
    )

    result = cur.fetchone()

    cur.close()
    conn.close()

    if result:
        return {
            "name": result[0],
            "stock": result[1],
            "location": result[2]
        }
    return None


# ---------------- FUZZY MATCH ---------------- #
def fuzzy_match_medicine(query):
    match, score = process.extractOne(query, medicine_list)

    if score > 80:
        return match
    return None


# ---------------- FAST RETRIEVAL (MiniLM) ---------------- #
def fast_search(query, top_k=10):
    query_embedding = mini_model.encode(query, convert_to_tensor=True)

    scores = util.cos_sim(query_embedding, mini_embeddings)[0]
    top_results = torch.topk(scores, k=top_k)

    return [medicine_list[i] for i in top_results.indices]


# ---------------- RE-RANK (BioBERT) ---------------- #
def rerank_with_biobert(query, candidates, top_k=3):
    if not bio_model:
        return candidates[:top_k]

    query_embedding = bio_model.encode(query, convert_to_tensor=True)
    candidate_embeddings = bio_model.encode(candidates, convert_to_tensor=True)

    scores = util.cos_sim(query_embedding, candidate_embeddings)[0]
    top_results = torch.topk(scores, k=min(top_k, len(candidates)))

    return [candidates[i] for i in top_results.indices]


# ---------------- MAIN ROUTE ---------------- #
@app.route("/search", methods=["POST"])
def search_medicine():

    data = request.get_json(force=True)
    query = data.get("text") or data.get("medicine") or ""

    if query == "":
        return jsonify({"error": "No medicine provided"}), 400

    # ⚡ CACHE CHECK
    if query in cache:
        return jsonify(cache[query])

    # 1️⃣ Fuzzy match (fastest)
    matched = fuzzy_match_medicine(query)

    if matched:
        details = get_medicine_details(matched)

        response = {
            "input": query,
            "matched_medicine": matched,
            "match_type": "fuzzy",
            "details": details
        }

        cache[query] = response
        return jsonify(response)

    # 2️⃣ MiniLM retrieval
    candidates = fast_search(query, top_k=10)

    # 3️⃣ BioBERT re-ranking
    final_results = rerank_with_biobert(query, candidates)

    response = {
        "input": query,
        "match_type": "semantic_hybrid",
        "candidates": candidates,
        "final_results": final_results
    }

    cache[query] = response
    return jsonify(response)


@app.route("/")
def home():
    return jsonify({"status": "Optimized Medicine API 🚀"})


if __name__ == "__main__":
    app.run(debug=True)