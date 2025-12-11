document.addEventListener('DOMContentLoaded', () => {
    
    // === 1. КОНСТАНТЫ И ПЕРЕМЕННЫЕ ===
    const toggleButton = document.getElementById('theme-toggle');
    const body = document.body;
    const darkThemeClass = 'dark-mode';
    const storageKey = 'theme-preference-v2'; 
    // const surveyStorageKey = 'survey-results-storage'; // УДАЛЕНО: Локальное хранение удалено

    // === 2. ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ТЕМЫ ===
    
    // Применение сохраненной темы
    const currentTheme = localStorage.getItem(storageKey);
    if (currentTheme === darkThemeClass) {
        body.classList.add(darkThemeClass);
        if (toggleButton) toggleButton.innerHTML = '🌙'; 
    } else {
        if (toggleButton) toggleButton.innerHTML = '☀️'; 
    }

    // Функция переключения
    function toggleTheme() {
        document.documentElement.classList.toggle(darkThemeClass); 
        body.classList.toggle(darkThemeClass);

        if (body.classList.contains(darkThemeClass)) {
            toggleButton.innerHTML = '🌙';
            localStorage.setItem(storageKey, darkThemeClass);
        } else {
            toggleButton.innerHTML = '☀️';
            localStorage.setItem(storageKey, 'light-mode');
        }
    }

    if (toggleButton) {
        toggleButton.addEventListener('click', toggleTheme);
    }
    
    
    // === 3. ЛОГИКА ГАМБУРГЕР-МЕНЮ ===
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            // Переключаем символ для кнопки
            menuToggle.textContent = mainNav.classList.contains('active') ? '✕' : '☰';
        });
        
        // Закрываем меню при клике на любой пункт навигации
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                // Только если меню активно, закрываем его
                if (mainNav.classList.contains('active')) {
                    mainNav.classList.remove('active');
                    menuToggle.textContent = '☰';
                }
            });
        });
    }


    // === 4. ФУНКЦИИ ВАЛИДАЦИИ ===
    function validateName(value) {
        // Проверяет, что строка содержит только русские/английские буквы, пробелы и дефисы
        return /^[а-яА-ЯёЁa-zA-Z\s-]+$/.test(value);
    }

    function validatePhone(value) {
        // Проверяет, что строка содержит только цифры, пробелы, +, -, (, )
        return /^[0-9\s()+-]+$/.test(value);
    }


    // === 5. ЛОГИКА ОТПРАВКИ ФОРМЫ (survey.html) - ИСПОЛЬЗОВАНИЕ FORM SUBMIT ===
    const form = document.getElementById('college-survey-form'); 
    const successMessage = document.getElementById('success-message');
    const submitButton = form ? form.querySelector('.submit-button') : null; // Кнопка для блокировки

    if (form) {
        // Логика загрузки изображения
        const imageUpload = document.getElementById('image-upload');
        const customUploadButton = document.getElementById('custom-upload-button');
        const imagePreview = document.getElementById('image-preview');
        
        let imageFileName = null; 

        // Обработчик для клика по кастомной кнопке
        if (customUploadButton) {
            customUploadButton.addEventListener('click', () => {
                imageUpload.click();
            });
        }
        
        // Обработчик для выбора файла
        if (imageUpload) {
            imageUpload.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                     // Проверка размера файла (2МБ)
                    if (file.size > 2 * 1024 * 1024) {
                        alert('Ошибка: Файл слишком большой. Максимальный размер 2 МБ. Пожалуйста, выберите другой файл.');
                        event.target.value = ''; // Сброс выбранного файла
                        imageFileName = null;
                        customUploadButton.textContent = 'Выбрать файл';
                        imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                        imagePreview.style.border = '2px dashed var(--color-border)';
                        return;
                    }
                    
                    imageFileName = file.name;
                    customUploadButton.textContent = `Выбран: ${imageFileName.substring(0, 15)}...`;

                    // Предпросмотр
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Предпросмотр фото" style="max-width: 100%; max-height: 100%; border-radius: 8px; object-fit: cover;">`;
                        imagePreview.style.border = 'none';
                    };
                    reader.readAsDataURL(file);
                } else {
                    imageFileName = null;
                    customUploadButton.textContent = 'Выбрать файл';
                    imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                    imagePreview.style.border = '2px dashed var(--color-border)';
                }
            });
        }

        /**
         * Асинхронная функция для отправки данных на FormSubmit.co.
         * @param {Object} data - Объект с данными формы.
         */
        async function sendDataToFormSubmit(data) {
            // !!! РЕАЛЬНЫЙ АДРЕС ДЛЯ ОТПРАВКИ ДАННЫХ НА ВАШ EMAIL !!!
            const formSubmitEndpoint = 'https://formsubmit.co/erhatashatuly@gmail.com'; 

            try {
                // Отправляем данные как JSON для удобства передачи Base64
                const response = await fetch(formSubmitEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json' // Важно для получения JSON-ответа от FormSubmit
                    },
                    body: JSON.stringify(data),
                });
                
                if (!response.ok) {
                    throw new Error(`Ошибка сети: ${response.status} ${response.statusText}`);
                }
                
                // FormSubmit возвращает 200/202 при успешной отправке
                return { success: true, message: 'Данные успешно отправлены.' };

            } catch (error) {
                console.error('Критическая ошибка при отправке данных:', error);
                return { success: false, message: `Ошибка отправки: ${error.message || 'Неизвестная ошибка.'}` };
            }
        }
        

        // Обработчик отправки формы
        form.addEventListener('submit', async function(event) {
            event.preventDefault(); 

            const fio = document.getElementById('fio').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const exhibition_theme = document.getElementById('exhibition_theme').value.trim();
            const file = imageUpload.files[0];
            
            // Блокировка кнопки во время отправки
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Отправка...';
            }
            
            // ВАЛИДАЦИЯ (JS-ПРОВЕРКА)
            if (!validateName(fio)) {
                alert('Ошибка: Поле Ф.И.О. должно содержать только буквы, пробелы и дефисы.');
                 if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }
            
            if (!validateName(exhibition_theme)) {
                alert('Ошибка: Поле "Тема Выставки" должно содержать только буквы, пробелы и дефисы.');
                 if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }

            if (!validatePhone(phone)) {
                alert('Ошибка: Поле "Номер телефона" должно содержать только цифры и допустимые символы (+, -, (), пробелы).');
                 if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }

            // Функция для обработки отправки данных
            const processSubmission = async (base64Image = null) => {
                const formData = {
                    // Специальное поле для FormSubmit (Тема письма)
                    _subject: "Новая регистрация с сайта Колледжа", 
                    
                    "Ф.И.О.": fio, // Поля переименованы для лучшего отображения в письме
                    "Телефон": phone,
                    "Тема_Выставки": exhibition_theme,
                    "Дата_Отправки": new Date().toLocaleString('ru-RU'),
                    // Base64 строка картинки будет отправлена в письме
                    "Изображение_(Base64)": base64Image ? "Base64 строка прикреплена. Файл слишком большой для прямого прикрепления." : 'Нет изображения',
                    "Полная_Base64_строка": base64Image, // Сама строка (может быть длинной)
                };

                const result = await sendDataToFormSubmit(formData);
                
                // Разблокировка кнопки и восстановление текста
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Отправить данные';
                }
                
                if (result.success) {
                    form.style.display = 'none';
                    successMessage.style.display = 'block';

                    // !!! УДАЛЕНИЕ ССЫЛКИ НА results.html (т.к. результаты теперь на почте) !!!
                    
                    form.reset(); 
                    // Сброс превью
                    imageFileName = null;
                    customUploadButton.textContent = 'Выбрать файл';
                    imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                    imagePreview.style.border = '2px dashed var(--color-border)';

                } else {
                    alert(`Не удалось отправить данные. Попробуйте еще раз. Сообщение: ${result.message}`);
                }
            };

            // Обработка изображения (асинхронно)
            if (file) {
                const reader = new FileReader();
                reader.onloadend = function() {
                    processSubmission(reader.result); // Передача Base64 строки
                };
                reader.onerror = function() {
                    alert('Ошибка при чтении файла.');
                    processSubmission(null); // Отправка без изображения
                };
                reader.readAsDataURL(file);
            } else {
                processSubmission(null); // Отправка без изображения
            }
        });
    }

    // === 6. ЛОГИКА ОТОБРАЖЕНИЯ РЕЗУЛЬТАТОВ (results.html) - АДАПТАЦИЯ ПОД СЕРВИС ===
    const resultsContainer = document.getElementById('survey-results-container');
    
    if (resultsContainer) {
        // !!! ЛОГИКА ОТОБРАЖЕНИЯ И КНОПКА ОЧИСТКИ ЛОКАЛЬНЫХ РЕЗУЛЬТАТОВ УДАЛЕНЫ !!!
        
        resultsContainer.innerHTML = `
            <h2 class="form-title">Просмотр результатов</h2>
            <p class="intro-text">
                <span class="highlight">Все данные отправляются на email</span>: 
                <strong>collegesemey@gmail.com</strong>.
            </p>
        `;
    }
});