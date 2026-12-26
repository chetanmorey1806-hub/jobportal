import { Component } from 'react';

// If a page fails to open, show a message with a retry button instead of an empty screen.
// Layout gives it the page address as key, so moving to another page clears the error.
export default class PageError extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err) {
    console.error('Page failed to open', err);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="wrap empty" role="alert">
        <h1>This page did not open</h1>
        <p>Check your internet connection and try again.</p>
        <button type="button" className="btn" onClick={() => { sessionStorage.removeItem('jn-page-reload'); window.location.reload(); }}>Try again</button>
      </div>
    );
  }
}
