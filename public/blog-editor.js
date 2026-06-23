const quill = new Quill("#editor", {
  theme: "snow",
  placeholder: "Write your blog here...",
  modules: {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["blockquote", "link"],
      ["clean"],
    ],
  },
});

const blogForm = document.querySelector("#blogForm");
const bodyInput = document.querySelector("#body");

blogForm.addEventListener("submit", (e) => {
  const content = quill.root.innerHTML;
  const plainText = quill.getText().trim();

  if (!plainText) {
    e.preventDefault();
    alert("Please write blog content");
    return;
  }

  bodyInput.value = content;
});