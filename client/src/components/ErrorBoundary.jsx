import { Component } from 'react';

// Catches a crash in any component inside it and shows a message instead of
// a blank page. Error boundaries are the one thing React still writes as a
// class: there is no hook for "a child threw while rendering".
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { crashed: false };
  }

  // React calls this when a child throws. What it returns becomes the new state.
  static getDerivedStateFromError() {
    return { crashed: true };
  }

  // A place to log the details (to the Console here; a real app might send them to a service).
  componentDidCatch(error, info) {
    console.error('Something crashed while drawing the page:', error, info.componentStack);
  }

  render() {
    if (this.state.crashed) {
      return (
        <p className="message error">
          Something went wrong while showing this quote. Try another ticker or refresh.
        </p>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
