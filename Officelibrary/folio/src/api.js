const API_URL = "http://127.0.0.1:8000";

const COVER_COLORS = ["#D9E4DC", "#E9DFD1", "#E5DCEB", "#E9E4D4", "#DCE3EB", "#EBE0DC"];

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Ошибка сервера: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (data) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getUsers: () => request("/auth/users"),

  getBooks: async () => {
    const data = await request("/books");
    return data.map((b, idx) => ({
      ...b,
      category: b.genre,
      code: b.inventory,
      status: b.available ? "Доступна" : "Выдана",
      color: COVER_COLORS[idx % COVER_COLORS.length],
    }));
  },

  addBook: (bookData) =>
    request("/books", {
      method: "POST",
      body: JSON.stringify(bookData),
    }),

  deleteBook: (bookId) =>
    request(`/books/${bookId}`, {
      method: "DELETE",
    }),

  getLoans: (userId = null) =>
    request(userId ? `/loans?user_id=${userId}` : "/loans"),

  borrowBook: (userId, bookId, days = 21) =>
    request("/loans", {
      method: "POST",
      body: JSON.stringify({ user_id: userId, book_id: bookId, days }),
    }),

  returnBook: (loanId) =>
    request(`/loans/${loanId}/return`, {
      method: "POST",
    }),
};
