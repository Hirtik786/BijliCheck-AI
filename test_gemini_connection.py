"""
BijliCheck - Google Cloud & Gemini Connection Verification Script
Checks authentication, project settings, and connectivity to Vertex AI / Gemini models.
"""

import os
import sys

def check_environment():
    print("=" * 60)
    print("BijliCheck: Environment & Authentication Diagnostics")
    print("=" * 60)
    
    # 1. Environment variables check
    gcp_project = os.environ.get("GOOGLE_CLOUD_PROJECT") or os.environ.get("GCLOUD_PROJECT")
    gcp_location = os.environ.get("GOOGLE_CLOUD_LOCATION", "global")
    adc_file = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")

    print(f"[*] GOOGLE_CLOUD_PROJECT          : {gcp_project or '<Not Set>'}")
    print(f"[*] GOOGLE_CLOUD_LOCATION         : {gcp_location}")
    print(f"[*] GOOGLE_APPLICATION_CREDENTIALS: {adc_file or '<Default Location>'}")
    print(f"[*] GEMINI_API_KEY / GOOGLE_API_KEY : {'<Configured>' if api_key else '<Not Set>'}")

    # 2. Check Google Auth library
    auth_mode = None
    try:
        import google.auth
        credentials, project_id = google.auth.default()
        quota_project = getattr(credentials, 'quota_project_id', None)
        discovered_project = project_id or gcp_project or quota_project
        
        print(f"[+] Google Auth Default Credentials: Found ({type(credentials).__name__})")
        print(f"[+] Credentials Quota Project      : {quota_project or '<None>'}")
        print(f"[+] Active Project ID              : {discovered_project or '<None>'}")
        
        auth_mode = "vertex_ai"
        if not gcp_project and discovered_project:
            gcp_project = discovered_project
    except Exception as e:
        print(f"[-] Google Auth Default Credentials: Not found ({e})")
        if api_key:
            auth_mode = "api_key"
            print("[*] Falling back to Direct Gemini API Key mode.")

    print("-" * 60)
    return auth_mode, gcp_project, gcp_location, api_key


def test_gemini_connection(auth_mode, project_id, location, api_key):
    print("Attempting connection to Gemini via Google Cloud Vertex AI / GenAI...")
    model_name = "gemini-3.8-flash"  # standard recommended model for Vertex AI

    try:
        from google import genai

        if auth_mode == "vertex_ai":
            if not project_id:
                print("[-] Error: Vertex AI mode requires a valid Google Cloud Project ID.")
                print("    Please set the GOOGLE_CLOUD_PROJECT environment variable or configure ADC.")
                return False

            print(f"[*] Initializing GenAI Client in Vertex AI mode (Project: '{project_id}', Region: '{location}')...")
            client = genai.Client(vertexai=True, project=project_id, location=location)
        elif auth_mode == "api_key":
            print("[*] Initializing GenAI Client in API Key mode...")
            client = genai.Client(api_key=api_key)
        else:
            print("[-] No valid authentication credentials found.")
            return False

        print(f"[*] Sending test prompt to model '{model_name}'...")
        prompt = (
            "You are the AI core for BijliCheck, an electricity bill analyzer for Pakistan. "
            "Reply with a 1-sentence confirmation that the connection is active."
        )
        
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
        )

        print("\n" + "=" * 60)
        print("[SUCCESS] Response received from Gemini on Vertex AI:")
        print("=" * 60)
        print(f"{response.text.strip()}\n")
        return True

    except Exception as e:
        print("\n" + "=" * 60)
        print(f"[ERROR] Connection failed: {type(e).__name__}: {e}")
        print("=" * 60)
        return False


if __name__ == "__main__":
    mode, project, loc, key = check_environment()
    success = test_gemini_connection(mode, project, loc, key)
    sys.exit(0 if success else 1)
