import { Component } from "react";
import ErrorPage from "./ErrorPage";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Error tak terduga:", error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <ErrorPage
        code="500"
        title="Terjadi kesalahan"
        message="Maaf, ada yang tidak beres di aplikasi. Coba muat ulang halaman."
      >
        <button
          onClick={() => window.location.reload()}
          className="rounded-full bg-abi-red px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
        >
          Muat ulang
        </button>
        <a
          href="/"
          className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
        >
          Beranda
        </a>
      </ErrorPage>
    );
  }
}