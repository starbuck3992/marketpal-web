export interface PopupMessage<T = unknown> {
  status: 'success' | 'error'
  data?: T
}
