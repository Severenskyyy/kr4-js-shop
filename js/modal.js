/* modal.js — модальное окно «Купить в 1 клик» на элементе <dialog>.
   showModal() сам переносит фокус в окно, делает страницу под ним недоступной
   и закрывает окно по Esc; после close() фокус возвращается на кнопку. */

function initModals() {
  document.querySelectorAll('[data-modal-open]').forEach((button) => {
    const dialog = document.getElementById(button.dataset.modalOpen);
    if (dialog) {
      button.addEventListener('click', () => dialog.showModal());
    }
  });

  document.querySelectorAll('dialog.modal').forEach((dialog) => {
    dialog.querySelectorAll('[data-modal-close]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });

    // клик по затемнённому фону: событие приходит на сам <dialog>, а не на окно внутри него
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // окно закрыли после успешной отправки — при следующем открытии снова показываем форму
    dialog.addEventListener('close', () => {
      const form = dialog.querySelector('form');
      const success = dialog.querySelector('[data-form-success]');
      if (form && success) {
        form.hidden = false;
        success.hidden = true;
      }
    });
  });
}
