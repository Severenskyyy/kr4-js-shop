/* validation.js — проверка форм заявки, «Купить в 1 клик» и обратной связи.
   Ошибки выводятся текстом под полями, без alert(). */

const PHONE_PATTERN = /^\+?[\d\s()-]{10,18}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Правило для каждого поля по его name: вернуть текст ошибки или пустую строку
const validators = {
  name(value) {
    if (!value) {
      return 'Введите имя';
    }
    return value.length < 2 ? 'Имя слишком короткое — нужно хотя бы 2 буквы' : '';
  },
  phone(value) {
    if (!value) {
      return 'Введите телефон';
    }
    const digits = value.replace(/\D/g, '');
    const isValid = PHONE_PATTERN.test(value) && digits.length >= 10 && digits.length <= 12;
    return isValid ? '' : 'Телефон в формате +7 999 123-45-67';
  },
  email(value) {
    if (!value) {
      return 'Введите e-mail';
    }
    return EMAIL_PATTERN.test(value) ? '' : 'Проверьте e-mail: нужны знак @ и домен, например name@mail.ru';
  },
  product(value) {
    return value ? '' : 'Выберите товар';
  },
  topic(value) {
    return value ? '' : 'Выберите тему обращения';
  },
  message(value) {
    return value.length >= 10 ? '' : 'Напишите хотя бы пару слов — от 10 символов';
  },
  consent(value, field) {
    return field.checked ? '' : 'Нужно согласие на обработку данных';
  },
};

// Проверить одно поле и показать или убрать его ошибку. true — поле в порядке
function validateField(field) {
  const validator = validators[field.name];
  if (!validator) {
    return true; // для поля нет правила — например, комментарий
  }
  const message = validator(field.value.trim(), field);
  const errorElement = document.getElementById(`${field.id}-error`);
  if (errorElement) {
    errorElement.textContent = message;
  }
  if (message) {
    field.setAttribute('aria-invalid', 'true'); // красная рамка — в CSS по этому атрибуту
  } else {
    field.removeAttribute('aria-invalid');
  }
  return !message;
}

// Проверяем все поля сразу, чтобы показать все ошибки; возвращаем первое неверное поле
function validateForm(form) {
  let firstInvalidField = null;
  Array.from(form.elements).forEach((field) => {
    const isValid = validateField(field);
    if (!isValid && !firstInvalidField) {
      firstInvalidField = field;
    }
  });
  return firstInvalidField;
}

function clearErrors(form) {
  form.querySelectorAll('.order-form__error').forEach((element) => {
    element.textContent = '';
  });
  form.querySelectorAll('[aria-invalid]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
}

// Имитация отправки: настоящего сервера у учебного проекта нет
function sendForm(form) {
  const button = form.querySelector('[type="submit"]');
  const buttonText = button.textContent;
  button.disabled = true;
  button.textContent = 'Отправляем…';

  setTimeout(() => {
    button.disabled = false;
    button.textContent = buttonText;
    form.reset();
    const success = form.parentElement.querySelector('[data-form-success]');
    form.hidden = true;
    success.hidden = false;
    success.focus(); // скринридер сразу прочитает сообщение об успехе
  }, 800);
}

function initForms() {
  document.querySelectorAll('form[data-validate]').forEach((form) => {
    const status = form.querySelector('[data-form-status]');

    form.addEventListener('submit', (event) => {
      event.preventDefault(); // не перезагружаем страницу
      form.dataset.checked = 'true';
      const firstInvalidField = validateForm(form);
      if (firstInvalidField) {
        if (status) {
          status.textContent = 'Проверьте поля, отмеченные красным.';
        }
        firstInvalidField.focus();
        return;
      }
      if (status) {
        status.textContent = '';
      }
      sendForm(form);
    });

    // после первой попытки отправки ошибка пропадает, как только поле исправили
    ['input', 'change'].forEach((eventName) => {
      form.addEventListener(eventName, (event) => {
        if (form.dataset.checked) {
          validateField(event.target);
        }
      });
    });

    form.addEventListener('reset', () => {
      delete form.dataset.checked;
      clearErrors(form);
      if (status) {
        status.textContent = '';
      }
    });
  });
}
