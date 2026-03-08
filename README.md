# 🏥 Smart Pharmacy – AI Powered Medicine Recommendation System

Smart Pharmacy is a **full-stack healthcare platform** designed to simplify the process of finding medicines, analyzing prescriptions, and locating nearby pharmacies.  
The system integrates **AI, OCR, and location-based services** to provide intelligent healthcare assistance.

---

## ✨ Key Features

🔍 **Medicine Search**  
Search medicines and get suggestions for similar or alternative medicines.

📄 **Prescription Upload (OCR)**  
Upload prescription images or PDFs and automatically extract medicine names.

🤖 **AI Symptom Analysis**  
Predict possible diseases based on symptoms and suggest relevant medicines.

📍 **Nearby Pharmacy Finder**  
Find pharmacies near your location using Google Maps integration.

⏰ **SMS Medicine Reminders**  
Receive automated SMS reminders for medicine intake using Twilio.

🏥 **Pharmacy Dashboard**  
Pharmacy staff can log in and update medicine inventory.

📜 **User History Tracking**  
Stores previous prescriptions, searches, and recommendations.

---

## 🛠 Tech Stack

### Frontend
- React
- HTML / CSS
- JavaScript
- Vite

### Backend
- Python
- Flask / FastAPI
- REST APIs

### AI / Machine Learning
- Symptom-based disease prediction
- Semantic medicine recommendation
- OCR-based prescription text extraction

### APIs & Services
- Twilio API (SMS reminders)
- Google Maps API (pharmacy location)
- Google Cloud Vision API (OCR)

### Database / Storage
- CSV datasets
- JSON user storage

---

## 🏗 System Architecture

User → Frontend (React)  
⬇  
Backend APIs (Flask / FastAPI)  
⬇  
AI Models + OCR Processing  
⬇  
Database / External APIs  
⬇  
Results returned to user

---

## 📂 Project Structure
Smart-Pharmacy
│
├── backend
│ ├── app.py
│ ├── models
│ ├── routes
│
├── smart-pharmacy-frontend
│ ├── src
│ ├── public
│ ├── package.json
│
├── dataset
│ ├── medicine.csv
│ ├── disease.csv
│
├── users.json
├── requirements.txt
└── README.md


---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository


git clone https://github.com/iiitia/Smart-Pharmacy.git

cd Smart-Pharmacy


### 2️⃣ Install Backend Dependencies


pip install -r requirements.txt


### 3️⃣ Run Backend Server


python app.py


### 4️⃣ Run Frontend


cd smart-pharmacy-frontend
npm install
npm run dev


---

## 📸 Screenshots

Add screenshots of your application UI here.

Example:
- Homepage
- Medicine search
- Pharmacy finder
- Prescription upload

---

## 🚀 Future Improvements

- Deploy system on AWS / GCP
- Real-time pharmacy inventory updates
- Advanced AI medicine recommendation
- Chatbot-based medical assistant

---

## 👩‍💻 Author

**Shruti**  
B.Tech CSE – IIIT Guwahati

GitHub: https://github.com/iiitia

---

⭐ If you find this project useful, consider giving it a star!
