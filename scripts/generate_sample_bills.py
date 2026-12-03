"""
BijliCheck — Sample Electricity Bill Generator
Generates realistic sample K-Electric electricity bill images for testing and demonstration.
"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_bill_image(
    output_path: str,
    title: str,
    consumer_name: str,
    consumer_no: str,
    bill_month: str,
    tariff: str,
    prev_reading: str,
    curr_reading: str,
    units: str,
    cost_electricity: str,
    fpa: str,
    fc_surcharge: str,
    taxes: str,
    total_payable: str,
    due_date: str,
    accent_color: tuple = (14, 116, 144), # cyan/slate
    watermark_note: str = ""
):
    width, height = 800, 1100
    img = Image.new("RGB", (width, height), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)

    # Header Banner
    draw.rectangle([(0, 0), (width, 100)], fill=accent_color)
    draw.rectangle([(0, 100), (width, 106)], fill=(245, 158, 11)) # Amber stripe

    # Header text
    draw.text((30, 20), "K-ELECTRIC LIMITED", fill=(255, 255, 255))
    draw.text((30, 48), "POWER • THAT RUNS KARACHI — ELECTRICITY BILL", fill=(224, 242, 254))
    draw.text((580, 25), "BILLING COPY", fill=(254, 240, 138))
    draw.text((580, 50), f"MONTH: {bill_month.upper()}", fill=(255, 255, 255))

    # Watermark / Banner note
    if watermark_note:
        draw.rectangle([(30, 118), (width - 30, 145)], fill=(254, 226, 226), outline=(239, 68, 68))
        draw.text((45, 124), f"AUDIT FIXTURE: {watermark_note}", fill=(185, 28, 28))

    # Consumer Details Box
    draw.rectangle([(30, 160), (width - 30, 280)], fill=(248, 250, 252), outline=(203, 213, 225))
    draw.rectangle([(30, 160), (width - 30, 190)], fill=(226, 232, 240))
    draw.text((45, 168), "CONSUMER & CONNECTION IDENTIFICATION", fill=(15, 23, 42))

    draw.text((45, 205), f"Consumer Name:   {consumer_name}", fill=(30, 41, 59))
    draw.text((45, 228), f"Consumer No:     {consumer_no}", fill=(30, 41, 59))
    draw.text((45, 251), f"Premises / Area: Gulshan-e-Iqbal, Block 13-D, Karachi", fill=(71, 85, 105))

    draw.text((440, 205), f"Tariff Category: {tariff}", fill=(30, 41, 59))
    draw.text((440, 228), f"Sanctioned Load: 3.0 kW (Single Phase)", fill=(30, 41, 59))
    draw.text((440, 251), f"Billing Period:  01-Oct-2026 to 30-Oct-2026", fill=(71, 85, 105))

    # Meter Reading Table
    draw.rectangle([(30, 300), (width - 30, 410)], fill=(255, 255, 255), outline=(203, 213, 225))
    draw.rectangle([(30, 300), (width - 30, 330)], fill=(241, 245, 249))
    draw.text((45, 308), "METER READING & CONSUMPTION DETAIL", fill=(15, 23, 42))

    headers = [("Meter No", 45), ("Prev Reading", 180), ("Curr Reading", 320), ("MF", 460), ("Billed Units", 560), ("Status", 680)]
    for h, x in headers:
        draw.text((x, 340), h, fill=(100, 116, 139))
    
    draw.line([(30, 362), (width - 30, 362)], fill=(226, 232, 240))

    values = [("KE-982143", 45), (prev_reading, 180), (curr_reading, 320), ("1.0", 460), (f"{units} kWh", 560), ("Normal OK", 680)]
    for v, x in values:
        draw.text((x, 375), v, fill=(15, 23, 42))

    # Billing Calculation Details
    draw.rectangle([(30, 430), (width - 30, 780)], fill=(255, 255, 255), outline=(203, 213, 225))
    draw.rectangle([(30, 430), (width - 30, 460)], fill=(241, 245, 249))
    draw.text((45, 438), "ITEMIZED BILLING CHARGES & GOVERNMENT LEVIES (PKR)", fill=(15, 23, 42))

    charge_rows = [
        ("Cost of Electricity (Base Tariff Variable)", cost_electricity),
        ("Meter Rent", "20.00"),
        ("Fuel Price Adjustment (FPA - NEPRA Surcharge)", fpa),
        ("Financing Cost (FC) Surcharge @ Rs. 3.23/kWh", fc_surcharge),
        ("Quarterly Tariff Adjustment (QTA)", "180.00"),
        ("Electricity Duty (ED) @ 1.5%", "18.50"),
        ("General Sales Tax (GST) & Extra Tax", taxes),
        ("PBF / TV License Fee", "35.00"),
        ("Arrears / Previous Adjustments", "0.00"),
    ]

    curr_y = 475
    for item, amount in charge_rows:
        draw.text((50, curr_y), item, fill=(51, 65, 85))
        draw.text((650, curr_y), f"Rs. {amount}", fill=(15, 23, 42))
        draw.line([(45, curr_y + 24), (width - 45, curr_y + 24)], fill=(241, 245, 249))
        curr_y += 32

    # Total Payable Section
    draw.rectangle([(30, 800), (width - 30, 940)], fill=(240, 253, 250), outline=(45, 212, 191), width=2)
    draw.text((50, 820), "PAYABLE WITHIN DUE DATE:", fill=(15, 118, 110))
    draw.text((450, 815), f"PKR {total_payable}", fill=(15, 118, 110))

    draw.line([(45, 860), (width - 45, 860)], fill=(204, 251, 241))

    draw.text((50, 875), f"DUE DATE: {due_date}", fill=(15, 23, 42))
    draw.text((450, 875), "PAYABLE AFTER DUE DATE (Inc LPS):", fill=(100, 116, 139))
    draw.text((450, 900), f"PKR {round(float(total_payable.replace(',', '')) * 1.08):,}", fill=(185, 28, 28))

    # Past 6 Months Table
    draw.rectangle([(30, 960), (width - 30, 1040)], fill=(248, 250, 252), outline=(226, 232, 240))
    draw.text((45, 970), "LAST 6 MONTHS CONSUMPTION HISTORY (UNITS):", fill=(71, 85, 105))
    hist = "May: 140 | Jun: 145 | Jul: 148 | Aug: 142 | Sep: 138 | Oct: " + units
    draw.text((45, 995), hist, fill=(15, 23, 42))

    # Footer note
    draw.text((30, 1060), "Complaints & NEPRA Inquiries: Call KE 118 or visit nepra.org.pk", fill=(148, 163, 184))
    draw.text((520, 1060), "BijliCheck Verified Audit Fixture", fill=(148, 163, 184))

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    img.save(output_path, "PNG")
    print(f"Generated: {output_path}")


if __name__ == "__main__":
    out_dir = os.path.join(os.path.dirname(__file__), "..", "backend", "sample_bills")
    os.makedirs(out_dir, exist_ok=True)

    # 1. Normal Protected Bill
    create_bill_image(
        output_path=os.path.join(out_dir, "sample_normal.png"),
        title="K-Electric Normal Protected Bill",
        consumer_name="Zubair Khan",
        consumer_no="0400055443322",
        bill_month="October 2026",
        tariff="A-1 Residential (Protected)",
        prev_reading="3200",
        curr_reading="3345",
        units="145",
        cost_electricity="1,037.20",
        fpa="380.00",
        fc_surcharge="468.35",
        taxes="0.00 (Exempt)",
        total_payable="2,101",
        due_date="18-Oct-2026",
        accent_color=(2, 132, 199),
        watermark_note="NORMAL PROTECTED BILL — 145 UNITS (NO OVERBILLING)"
    )

    # 2. Calculation Error Bill
    create_bill_image(
        output_path=os.path.join(out_dir, "sample_calc_error.png"),
        title="K-Electric Calculation Error Fixture",
        consumer_name="Tariq Mehmood",
        consumer_no="0400012345678",
        bill_month="October 2026",
        tariff="A-1 Residential (Unprotected)",
        prev_reading="4520",
        curr_reading="4870",  # Actual units 350
        units="380",          # Overbilled units 380!
        cost_electricity="10,450.00",
        fpa="1,250.00",
        fc_surcharge="1,227.40",
        taxes="2,606.75",
        total_payable="17,500",  # Sum of components is ~16,034 but billed 17,500 (+1,466 error)
        due_date="19-Oct-2026",
        accent_color=(185, 28, 28),
        watermark_note="VERIFIED CALCULATION ERROR — 30 EXTRA UNITS & RS. 1,466 DISCREPANCY"
    )

    # 3. Slab Jump Anomaly Bill
    create_bill_image(
        output_path=os.path.join(out_dir, "sample_slab_jump.png"),
        title="K-Electric Slab Jump Anomaly Fixture",
        consumer_name="Amina Bibi",
        consumer_no="0400087654321",
        bill_month="October 2026",
        tariff="A-1 Residential (Slab Cliff Triggered)",
        prev_reading="8100",
        curr_reading="8305",
        units="205",          # Crossed 200 unit threshold by 5 units!
        cost_electricity="4,078.70",
        fpa="850.00",
        fc_surcharge="662.15",
        taxes="1,153.83",     # 18% GST triggered on unprotected
        total_payable="7,030",
        due_date="20-Oct-2026",
        accent_color=(217, 119, 6),
        watermark_note="POTENTIAL ANOMALY — SLAB JUMP (205 UNITS EXCEEDED 200 CEILING BY 5 UNITS)"
    )
