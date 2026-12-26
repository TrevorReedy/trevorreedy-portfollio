import React from "react";
import { Link } from "react-router-dom";

// Catches errors from the lazily loaded blog page, e.g. when its JS chunk
// can't be downloaded (offline, or an old tab after a new deploy).
// Error boundaries must be class components in React.
export default class BlogLoadErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Blog page failed to load:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="blog-load-error">
        <p>Couldn't load this post.</p>
        <Link
          to="/"
          className="project-link"
          onClick={() => this.setState({ hasError: false })}
        >
          Home
        </Link>
      </div>
    );
  }
}
