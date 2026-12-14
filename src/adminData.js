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

export const initialSubmissions = [
  { id: 1, title: "Road repairs announced for Vizianagaram", reporter: "Ravi Kumar", category: "Local", location: "Vizianagaram / Gajapathinagaram", status: "Submitted", submittedAt: "Today, 9:15 AM", assignedEditor: "Unassigned", requiresSeniorApproval: false, seniorApproved: false, history: ["Submitted by Ravi Kumar"] },
  { id: 2, title: "New government hospital planned in Guntur", reporter: "Priya Reddy", category: "Politics", location: "Guntur / Tenali", status: "Under Review", submittedAt: "Today, 8:42 AM", assignedEditor: "Lakshmi", requiresSeniorApproval: true, seniorApproved: false, history: ["Submitted by Priya Reddy", "Assigned to Lakshmi"] },
  { id: 3, title: "School facilities need urgent attention", reporter: "Arjun Rao", category: "Education", location: "Krishna / Gudivada", status: "Requires Correction", submittedAt: "Yesterday, 4:30 PM", assignedEditor: "Lakshmi", requiresSeniorApproval: false, seniorApproved: false, reason: "Please confirm the source and add a supporting image.", history: ["Submitted by Arjun Rao", "Correction requested by Editor"] },
  { id: 4, title: "Local farmers prepare for the rabi season", reporter: "S. Lakshmi", category: "Agriculture", location: "Warangal / Hanamkonda", status: "Approved", submittedAt: "Today, 7:55 AM", assignedEditor: "Arjun", requiresSeniorApproval: false, seniorApproved: false, history: ["Submitted by S. Lakshmi", "Approved by Editor"] },
  { id: 5, title: "District sports meet opens this weekend", reporter: "Mohan Reddy", category: "Sports", location: "Nellore / Kavali", status: "Published", submittedAt: "Yesterday, 1:20 PM", assignedEditor: "Arjun", requiresSeniorApproval: false, seniorApproved: false, history: ["Submitted by Mohan Reddy", "Approved by Editor", "Published by Editor"] },
  { id: 6, title: "Unverified claim about local services", reporter: "Kiran Kumar", category: "Local", location: "Kurnool / Adoni", status: "Rejected", submittedAt: "Yesterday, 11:10 AM", assignedEditor: "Lakshmi", requiresSeniorApproval: false, seniorApproved: false, reason: "The claim could not be verified.", history: ["Submitted by Kiran Kumar", "Rejected by Editor"] },
  { id: 7, title: "Road repairs announced for Vizianagaram", reporter: "Ravi Kumar", category: "Local", location: "Vizianagaram / Gajapathinagaram", status: "Published", submittedAt: "Yesterday, 9:15 AM", assignedEditor: "Lakshmi", requiresSeniorApproval: false, seniorApproved: false, history: ["Submitted by Ravi Kumar", "Approved by Editor", "Published by Editor"] },
  { id: 8, title: "Community health camp draws local families", reporter: "S. Rani", category: "Health", location: "Guntur / Tenali", status: "Published", submittedAt: "Yesterday, 8:00 AM", assignedEditor: "Arjun", requiresSeniorApproval: false, seniorApproved: false, history: ["Submitted by S. Rani", "Approved by Editor", "Published by Editor"] },
];

export const dashboardTopNews = [
  { id: 1, title: "District sports meet opens this weekend", location: "Nellore / Kavali", views: 1840 },
  { id: 2, title: "Road repairs announced for Vizianagaram", location: "Vizianagaram / Gajapathinagaram", views: 1260 },
  { id: 3, title: "Community health camp draws local families", location: "Guntur / Tenali", views: 940 },
];

export const dashboardCoverage = [
  { mandal: "Gajapathinagaram", district: "Vizianagaram", reporters: 3, status: "Covered" },
  { mandal: "Tenali", district: "Guntur", reporters: 2, status: "Covered" },
  { mandal: "Gudivada", district: "Krishna", reporters: 0, status: "Coverage gap" },
  { mandal: "Adoni", district: "Kurnool", reporters: 1, status: "Covered" },
];

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPhone = (phone) => /^\d{10}$/.test(phone);
