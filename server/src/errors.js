// An Error that also carries the HTTP status code the server should answer with.
// Throw it anywhere in a route, and the error handler in index.js uses its status.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
