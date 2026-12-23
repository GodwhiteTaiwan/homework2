const themeToggle = document.querySelector('.theme-toggle');
const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project');

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark');
  themeToggle.setAttribute('aria-pressed', 'true');
}

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

filters.forEach((button) => {
  button.addEventListener('click', () => {
    filters.forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');

    const category = button.dataset.filter;
    projects.forEach((project) => {
      const shouldShow = category === 'all' || project.dataset.category === category;
      project.classList.toggle('is-hidden', !shouldShow);
    });
  });
});

document.querySelectorAll('.project-image').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});
