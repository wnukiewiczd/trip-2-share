import pyrebase


# WAŻNE: dane do firebase powinny byc bezpiecznie przechowywane. 
config={
    'apiKey': "AIzaSyBk8RgQejaldhyEn7CAluZ1eX7fVxxHAWQ",
    'authDomain': "trip2share-79e77.firebaseapp.com",
    'projectId': "trip2share-79e77",
    'storageBucket': "trip2share-79e77.firebasestorage.app",
    'messagingSenderId': "581083872263",
    'appId': "1:581083872263:web:efb5e4e8abbe39e45a3ea2",
    'measurementId': "G-6FPZ1XGVQ7",
    'databaseURL': "https://trip2share-79e77-default-rtdb.firebaseio.com"
}
 
firebase=pyrebase.initialize_app(config)
auth = firebase.auth()

