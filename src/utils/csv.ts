import { type User } from "../types";

export function exportUsersToCSV(users: User[], filename = "users.csv") {
  const headers = [
    "Name",
    "Email",
    "DOB",
    "Gender",
    "HasProfilePic",
    "CreatedAt",
    "UpdatedAt",
  ];
  const rows = users.map((u) => [
    u.name,
    u.email,
    u.dob,
    u.gender,
    u.createdAt,
    u.updatedAt,
  ]);

  const csv = [headers, ...rows]
    .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}
