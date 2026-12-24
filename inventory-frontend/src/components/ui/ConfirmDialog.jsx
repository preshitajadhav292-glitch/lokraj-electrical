import Modal from './Modal'

export default function ConfirmDialog({
  title = 'Delete this record?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      width="380px"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-panel">
        <p>{message}</p>
      </div>
    </Modal>
  )
}
