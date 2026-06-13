import os
from docx import Document
from docx.shared import Inches

doc = Document()
doc.add_heading('Nexus Rail - System Documentation', 0)

base_path = r"C:\Users\madha\.gemini\antigravity\brain\39b519de-403e-478a-8cc3-1ff53908d2d4"

sections = [
    {
        "title": "1. Home Page / Welcome Screen",
        "image": "welcome_page_ui_1781350501707.png",
        "desc": "This is the landing page of the Nexus Rail system. Here, the user can see the main features, statistics, and a call-to-action to either Login or Register. Unauthenticated users must log in before they can search for trains or book tickets.\n\n(Me pituwe system eke pradhana visthara saha features balaganna puluwan. Ticket book karanna kalin user aniwaryayenma login wenna ho register wenna ona.)"
    },
    {
        "title": "2. User Registration",
        "image": "register_page_ui_1781350528009.png",
        "desc": "New users can create an account using this registration form. They need to provide their Full Name, Email, Mobile Number, Date of Birth, and a secure password.\n\n(Aluth user kenekta account ekak hadaganna me form eka use karanna puluwan. Nama, email eka, phone number eka, saha password eka dila meken register wenna puluwan.)"
    },
    {
        "title": "3. User Login",
        "image": "login_page_ui_1781350514424.png",
        "desc": "Existing users can sign in using their email and password. A 'Demo Account' button is also provided for testing purposes, which auto-fills valid credentials.\n\n(Account ekak thiyena users lata log wenna me form eka pawichchi karanawa. Testing walata pahasu wenna Demo Account ekakuth add karala thiyenawa.)"
    },
    {
        "title": "4. Train Search & Seat Booking",
        "image": "booking_page_ui_1781350546543.png",
        "desc": "After logging in, users can search for trains by selecting Origin, Destination, Date, and Passenger count. They can then select their preferred seats from the interactive seat map and proceed to checkout.\n\n(Log unata passe trains search karanna, seat map eken kamathi seats select karanna, saha payment ekata yanna me pituwen puluwan.)"
    },
    {
        "title": "5. User Dashboard",
        "image": "dashboard_ui_1781353171091.png",
        "desc": "The User Dashboard shows the user's booking history. It has tabs for 'Upcoming', 'Completed', and 'Cancelled' journeys. From here, users can also cancel their upcoming tickets.\n\n(User ge bookings okkoma balaganna dashboard eka thiyenawa. Upcoming, Completed, Cancelled kiyala wenama tabs thiyenawa. Ona nam ticket eka cancel karannath meken puluwan.)"
    },
    {
        "title": "6. QR Boarding Pass (E-Ticket)",
        "image": "qr_ticket_ui_1781353170827.png",
        "desc": "Once a ticket is booked or viewed from the completed list, a QR code boarding pass is generated. The user can save this as a PDF or show it to the ticket checker from their phone.\n\n(Ticket eka book kalama ho dashboard eken view kalama me QR ticket eka pennanawa. Meka PDF ekak widihata save karaganna ho phone eken pennanna puluwan.)"
    }
]

for sec in sections:
    doc.add_heading(sec['title'], level=1)
    img_path = os.path.join(base_path, sec['image'])
    if os.path.exists(img_path):
        doc.add_picture(img_path, width=Inches(6.0))
    else:
        doc.add_paragraph(f"[Image not found: {sec['image']}]")
    doc.add_paragraph(sec['desc'])

output_path = r"c:\Users\madha\Desktop\sad\Nexus_Rail_Documentation.docx"
doc.save(output_path)
print(f"Docx generated successfully at {output_path}")
