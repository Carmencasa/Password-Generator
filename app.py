
from flask import Flask, render_template, request, jsonify
import secrets
import string

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():
    data = request.get_json()

    length = int(data.get("length", 16))

    if not 8 <= length <= 64:
        return jsonify({"error": "Length must be between 8 and 64"}), 400

    characters = ""
    required = []

    if data.get("uppercase"):
        characters += string.ascii_uppercase
        required.append(string.ascii_uppercase)

    if data.get("lowercase"):
        characters += string.ascii_lowercase
        required.append(string.ascii_lowercase)

    if data.get("numbers"):
        characters += string.digits
        required.append(string.digits)

    if data.get("symbols"):
        characters += "!@#$%^&*()-_=+[]{}?"
        required.append("!@#$%^&*()-_=+[]{}?")

    if not characters:
        return jsonify({"error": "Select at least one character type"}), 400

    password = [secrets.choice(group) for group in required]

    password += [
        secrets.choice(characters)
        for _ in range(length - len(password))
    ]

    secrets.SystemRandom().shuffle(password)

    return jsonify({"password": "".join(password)})


if __name__ == "__main__":
    app.run(debug=True)
