export const initialUsers = [
  { id: 1, name: "Rahul Kumar", email: "rahul@example.com", phone: "9876543210", location: "Hyderabad", status: "Active" },
  { id: 2, name: "Priya Sharma", email: "priya@example.com", phone: "9876543211", location: "Vijayawada", status: "Active" },
  { id: 3, name: "Arun Reddy", email: "arun@example.com", phone: "9876543212", location: "Guntur", status: "Blocked" },
];

export const initialReporters = [
  { id: 1, name: "Rahul Kumar", email: "rahul@example.com", phone: "9876543210", location: "Hyderabad", category: "Local News", status: "Approved" },
  { id: 2, name: "Priya Sharma", email: "priya@example.com", phone: "9876543211", location: "Vijayawada", category: "Politics", status: "Approved" },
  { id: 3, name: "Arun Reddy", email: "arun@example.com", phone: "9876543212", location: "Guntur", category: "Sports", status: "Rejected" },
];

export const initialKYCRecords = [
  { id: 1, name: "Akhil", email: "akhil@gmail.com", phone: "9876543210", document: "Aadhaar Card", documentNumber: "XXXX-XXXX-1234", status: "Pending" },
  { id: 2, name: "prasana Kumar", email: "prasana@gmail.com", phone: "9876543211", document: "PAN Card", documentNumber: "ABCDE1234F", status: "Verified" },
  { id: 3, name: "devi", email: "devi@gmail.com", phone: "9876543212", document: "Aadhaar Card", documentNumber: "XXXX-XXXX-5678", status: "Rejected" },
  { id: 4, name: "varma Rao", email: "varma@gmail.com", phone: "9876543213", document: "Driving Licence", documentNumber: "DL-123456789", status: "Pending" },
];

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPhone = (phone) => /^\d{10}$/.test(phone);
