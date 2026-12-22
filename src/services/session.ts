export const currentToken = () => sessionStorage.getItem("token") || localStorage.getItem("token");

export function clearSession() {
  for (const storage of [sessionStorage, localStorage]) {
    storage.removeItem("token");
    storage.removeItem("user");
  }
}
