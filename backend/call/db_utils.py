import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load env from parent backend directory if possible, or local
load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

supabase: Client = create_client(url, key)


def get_booked_slots(date_str: str):
    """
    Returns a list of booked times for a given date.
    date_str format: YYYY-MM-DD
    """
    try:
        response = (
            supabase.table("appointments")
            .select("appointment_time")
            .eq("appointment_date", date_str)
            .execute()
        )
        booked = [row["appointment_time"] for row in response.data]
        return booked
    except Exception as e:
        print(f"Error fetching slots: {e}")
        return []


def book_appointment(
    name: str,
    age: int,
    gender: str,
    symptoms: str,
    date: str,
    time: str,
    address: str = "Voice Booking",
):
    """
    Books an appointment.
    """
    data = {
        "name": name,
        "age": age,
        "gender": gender,
        "address": address,
        "symptoms": symptoms,
        "appointment_date": date,
        "appointment_time": time,
        "priority": 5,  # Default, maybe AI can assess later
        "disease": "Voice Booking",
        "summary": "Booked via AI Voice Agent",
    }

    try:
        response = supabase.table("appointments").insert(data).execute()
        return response.data
    except Exception as e:
        print(f"Error booking: {e}")
        return None
