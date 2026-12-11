const baseChecks = (selectors) => selectors.map((selector, index) => ({
  id: `check-${index + 1}`,
  type: 'dom',
  selector,
  requirement: 'exists',
  message: `Add a matching element for the task.`,
}));

function lesson({ id, courseId, slug, title, summary, order, minutes, type = 'lesson', starter, solution, checks, objective, hints, blockExtra = [] }) {
  return {
    id, courseId, slug, title, summary, order, minutes,
    type,
    objectives: objective,
    content: [
      { type: 'text', text: summary },
      { type: 'heading', text: 'How it works' },
      { type: 'text', text: 'Read the example, then change the starter code and run it. Checks look for meaningful results rather than exact wording, so different valid solutions may pass.' },
      ...blockExtra,
      { type: 'tip', text: 'A useful habit: make one small change, run the code, and describe what changed.' },
      { type: 'heading', text: 'Recap' },
      { type: 'text', text: 'In this lesson you practised a small, reusable web-development skill. Keep it in the preview and use the hints if you get stuck.' },
    ],
    starter, solution, checks,
    instructions: 'Change the starter code to meet every requirement, then select Check Exercise.',
    hints: hints || ['Start with the element or selector named in the first requirement.', 'Use the example pattern, but choose names that make sense for your page.', 'Check the feedback panel, fix one failed requirement, and run again.'],
  };
}

const starterHtml = (body = '<h1>Hello, WebFoundry!</h1>') => `<main>\n  ${body}\n</main>`;
const starterCss = 'main {\n  font-family: system-ui, sans-serif;\n  padding: 2rem;\n}\n';
const starterJs = '// Add JavaScript here\n';

export const courses = [
  {
    id: 'html', title: 'HTML Foundations', color: 'orange', difficulty: 'Beginner',
    description: 'Structure pages with meaningful elements, links, forms, and accessible landmarks.',
  },
  {
    id: 'css', title: 'CSS Styling', color: 'teal', difficulty: 'Beginner',
    description: 'Shape typography, layout, colour, and responsive interfaces.',
  },
  {
    id: 'js', title: 'JavaScript Essentials', color: 'violet', difficulty: 'Beginner',
    description: 'Add values, decisions, reusable functions, data, and interaction.',
  },
];

export const lessons = [
  lesson({
    id:'html-1', courseId:'html', slug:'html-document', title:'HTML documents and elements', summary:'Learn how elements give a page structure and meaning.',
    order:1, minutes:12,
    starter:{ html:`<h1>Your heading</h1>\n<p>Write a short introduction here.</p>`, css:starterCss, js:'' },
    solution:{ html:`<h1>Welcome to WebFoundry</h1>\n<p>Building for the web starts with one clear element.</p>`, css:starterCss, js:'' },
    checks:[
      {id:'h1',type:'dom',selector:'h1',requirement:'exists',message:'Add one <h1> heading.'},
      {id:'h1-text',type:'dom',selector:'h1',requirement:'text',value:'',message:'Give the heading useful text.'},
      {id:'p',type:'dom',selector:'p',requirement:'exists',message:'Add a <p> paragraph.'},
    ],
    objective:['Recognise HTML tags and elements','Give a heading and paragraph meaningful text','Build a valid basic document'],
    blockExtra:[
      {type:'code',text:'<h1>My learning journal</h1>\n<p>I am learning HTML.</p>',label:'Annotated HTML example'},
      {type:'diagram',diagram:'html-element'},
      {type:'text',text:'Real-world example: a news story uses a heading for the headline and paragraphs for the article.'},
    ],
  }),
  lesson({
    id:'html-2', courseId:'html', slug:'links-images-lists', title:'Links, images, and lists', summary:'Create navigation and organised content that is usable by everyone.',
    order:2, minutes:15,
    starter:{html:`<h2>My study links</h2>\n<ul>\n  <li>HTML</li>\n</ul>\n<a href=\"#\">Add a link</a>\n<img src=\"\" alt=\"\">`,css:starterCss,js:''},
    solution:{html:`<h2>My study links</h2>\n<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>\n<a href=\"https://developer.mozilla.org\">Read MDN docs</a>\n<img src=\"https://placehold.co/160\" alt=\"A visual placeholder for a study resource\">`,css:starterCss,js:''},
    checks:[
      {id:'link',type:'dom',selector:'a[href]',requirement:'exists',message:'Add a link with an href.'},
      {id:'image-alt',type:'dom',selector:'img',requirement:'attr',attribute:'alt',message:'Give the image a meaningful alt attribute.'},
      {id:'list',type:'dom',selector:'ul li',requirement:'exists',message:'Use a list item inside a <ul>.'},
    ],
    objective:['Create useful links','Write meaningful alternative text','Organise repeated items with lists'],
    blockExtra:[{type:'text',text:'Real-world example: a recipe page links to ingredients and uses a list for each step.'},{type:'warning',text:'Image alternative text should describe the purpose of the image, not repeat “image”.'}],
  }),
  lesson({
    id:'html-3', courseId:'html', slug:'forms-labels', title:'Forms, inputs, and labels', summary:'Build clear forms that explain which information is required.',
    order:3, minutes:18,
    starter:{html:`<form>\n  <label>Name</label>\n  <input>\n  <button>Submit</button>\n</form>`,css:'form{max-width:20rem} label,input,button{display:block;margin:.5rem 0}',js:''},
    solution:{html:`<form>\n  <label for=\"name\">Name</label>\n  <input id=\"name\" name=\"name\" required>\n  <button type=\"submit\">Submit</button>\n</form>`,css:'form{max-width:20rem} label,input,button{display:block;margin:.5rem 0}',js:''},
    checks:[
      {id:'label',type:'dom',selector:'label[for]',requirement:'exists',message:'Connect a label to an input with for.'},
      {id:'input',type:'dom',selector:'input',requirement:'exists',message:'Add an input.'},
      {id:'button',type:'dom',selector:'button[type]',requirement:'exists',message:'Add a button with a type.'},
    ],
    objective:['Associate labels with controls','Use accessible form fields','Add a typed submit button'],
  }),
  lesson({
    id:'html-4', courseId:'html', slug:'semantic-accessibility', title:'Semantic HTML and accessibility', summary:'Use landmarks and headings to give browsers and assistive technology a clear page outline.',
    order:4, minutes:20,
    starter:{html:`<header>My page</header>\n<nav>Links</nav>\n<main>Content</main>\n<footer>Footer</footer>`,css:'header,nav,main,footer{display:block;padding:.75rem}',js:''},
    solution:{html:`<header><h1>My portfolio</h1></header>\n<nav aria-label=\"Main navigation\"><a href=\"#work\">Work</a></nav>\n<main><section id=\"work\"><h2>Selected work</h2></section></main>\n<footer><p>Built with care</p></footer>`,css:'header,nav,main,footer{display:block;padding:.75rem}',js:''},
    checks:[
      {id:'header',type:'dom',selector:'header',requirement:'exists',message:'Add a header landmark.'},
      {id:'main',type:'dom',selector:'main',requirement:'exists',message:'Add a main landmark.'},
      {id:'nav',type:'dom',selector:'nav',requirement:'exists',message:'Add a nav landmark.'},
      {id:'footer',type:'dom',selector:'footer',requirement:'exists',message:'Add a footer landmark.'},
    ],
    objective:['Use semantic landmarks','Create a useful heading outline','Improve navigation for assistive technology'],
    blockExtra:[{type:'diagram',diagram:'dom-tree'}],
  }),

  lesson({
    id:'css-1', courseId:'css', slug:'css-selectors-colours', title:'CSS syntax, selectors, and colour', summary:'Connect style rules to elements and choose consistent colours.',
    order:1, minutes:14,
    starter:{html:`<h1 class=\"title\">Colour my page</h1>\n<p>Every element can receive a style.</p>`,css:`h1 {\n  color: #102a43;\n}`,js:''},
    solution:{html:`<h1 class=\"title\">Colour my page</h1>\n<p>Every element can receive a style.</p>`,css:`h1 {\n  color: #008c7a;\n}\n.title { font-size: 3rem; }`,js:''},
    checks:[
      {id:'selector',type:'css',selector:'h1',property:'color',requirement:'exists',message:'Create an h1 colour declaration.'},
      {id:'font-size',type:'css',selector:'.title',property:'font-size',requirement:'exists',message:'Style the title class with font-size.'},
      {id:'p',type:'css',selector:'p',property:'color',requirement:'exists',message:'Add a rule for paragraphs.'},
    ],
    objective:['Read CSS syntax','Target elements and classes','Apply readable colours'],
  }),
  lesson({
    id:'css-2', courseId:'css', slug:'typography-box-model', title:'Typography and the box model', summary:'Control text, space, borders, and the size of elements.',
    order:2, minutes:18,
    starter:{html:`<article class=\"card\">\n  <h2>Plan the work</h2>\n  <p>Break the task into small pieces.</p>\n</article>`,css:`.card {\n  border: 1px solid #d7e2ef;\n}`,js:''},
    solution:{html:`<article class=\"card\"><h2>Plan the work</h2><p>Break the task into small pieces.</p></article>`,css:`.card { border: 1px solid #d7e2ef; padding: 1.5rem; margin: 1rem; border-radius: .75rem; } h2 { line-height: 1.2; }`,js:''},
    checks:[
      {id:'padding',type:'css',selector:'.card',property:'padding',requirement:'exists',message:'Add padding inside the card.'},
      {id:'margin',type:'css',selector:'.card',property:'margin',requirement:'exists',message:'Add margin around the card.'},
      {id:'radius',type:'css',selector:'.card',property:'border-radius',requirement:'exists',message:'Give the card rounded corners.'},
    ],
    objective:['Choose readable typography','Understand padding and margin','Style borders and rounded corners'],
    blockExtra:[{type:'diagram',diagram:'box-model'}],
  }),
  lesson({
    id:'css-3', courseId:'css', slug:'flexbox-grid', title:'Flexbox and Grid', summary:'Choose a layout system for rows, columns, and reusable cards.',
    order:3, minutes:22,
    starter:{html:`<section class=\"gallery\">\n  <article>One</article><article>Two</article><article>Three</article>\n</section>`,css:`.gallery {\n  display: block;\n}`,js:''},
    solution:{html:`<section class=\"gallery\"><article>One</article><article>Two</article><article>Three</article></section>`,css:`.gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }`,js:''},
    checks:[
      {id:'display',type:'css',selector:'.gallery',property:'display',requirement:'exists',message:'Set the gallery display property.'},
      {id:'columns',type:'css',selector:'.gallery',property:'grid-template-columns',requirement:'exists',message:'Define Grid columns.'},
      {id:'gap',type:'css',selector:'.gallery',property:'gap',requirement:'exists',message:'Add gap between cards.'},
    ],
    objective:['Compare Flexbox and Grid','Create a three-column layout','Control spacing between items'],
  }),
  lesson({
    id:'css-4', courseId:'css', slug:'responsive-design', title:'Responsive design and media queries', summary:'Adapt spacing and layout for small and large screens.',
    order:4, minutes:20,
    starter:{html:`<section class=\"panel\"><h2>Adapt to the screen</h2><p>Use a smaller layout on phones.</p></section>`,css:`.panel { padding: 2rem; }\n@media (max-width: 600px) {\n}`,js:''},
    solution:{html:`<section class=\"panel\"><h2>Adapt to the screen</h2><p>Use a smaller layout on phones.</p></section>`,css:`.panel { padding: 2rem; }\n@media (max-width: 600px) { .panel { padding: 1rem; } }`,js:''},
    checks:[
      {id:'relative',type:'css',selector:'*',property:'padding',requirement:'exists',message:'Set padding on the panel.'},
      {id:'media',type:'css',selector:'@media',property:'max-width',requirement:'exists',message:'Add a media query for small screens.'},
      {id:'mobile-rule',type:'css',selector:'@media .panel',property:'padding',requirement:'exists',message:'Change the panel padding inside the media query.'},
    ],
    objective:['Use relative sizing','Create a media query','Test one layout at different widths'],
  }),

  lesson({
    id:'js-1', courseId:'js', slug:'variables-types', title:'Values, variables, and console output', summary:'Store values and show useful information in the browser console.',
    order:1, minutes:16,
    starter:{html:`<button id=\"run\">Run example</button>`,css:'',js:`const courseName = "WebFoundry";\nconsole.log(courseName);`},
    solution:{html:`<button id=\"run\">Run example</button>`,css:'',js:`const courseName = "WebFoundry";\nconst lessonNumber = 1;\nconsole.log(courseName, lessonNumber);`},
    checks:[
      {id:'const',type:'javascript',pattern:'const\\\\s+',message:'Declare at least one value with const.'},
      {id:'console',type:'javascript',pattern:'console\\\\.(log|info)',message:'Send a value to the console.'},
      {id:'string',type:'javascript',pattern:'const\\\\s+\\\\w+\\\\s*=\\\\s*[\"`]',message:'Include a string or template value.'},
    ],
    objective:['Declare values','Distinguish common data types','Print multiple values to the console'],
  }),
  lesson({
    id:'js-2', courseId:'js', slug:'conditions-functions', title:'Conditions and reusable functions', summary:'Make decisions and package repeated behaviour into functions.',
    order:2, minutes:20,
    starter:{html:'',css:'',js:`function greet(name) {\n  return "Hello";\n}\nconsole.log(greet("Mina"));`},
    solution:{html:'',css:'',js:`function greet(name) {\n  if (name) return \`Hello, \${name}\`;\n  return "Hello";\n}\nconsole.log(greet("Mina"));`},
    checks:[
      {id:'function',type:'javascript',pattern:'function\\\\s+\\\\w+\\\\s*\\\\(',message:'Declare a named function.'},
      {id:'if',type:'javascript',pattern:'if\\\\s*\\\\(',message:'Add a condition.'},
      {id:'return',type:'javascript',pattern:'return\\\\s+',message:'Return a value from the function.'},
    ],
    objective:['Write a function','Return a useful result','Use a condition to choose behaviour'],
  }),
  lesson({
    id:'js-3', courseId:'js', slug:'arrays-objects-loops', title:'Arrays, objects, and loops', summary:'Organise related values and process each item predictably.',
    order:3, minutes:22,
    starter:{html:'',css:'',js:`const learner = { name: "Ari" };\nconsole.log(learner.name);`},
    solution:{html:'',css:'',js:`const learner = { name: "Ari" };\nconst skills = ["HTML", "CSS", "JavaScript"];\nfor (const skill of skills) console.log(learner.name, skill);`},
    checks:[
      {id:'array',type:'javascript',pattern:'\\\\[[^\\\\]]+',message:'Create an array.'},
      {id:'object',type:'javascript',pattern:'\\\\{[^}]*\\\\}',message:'Create an object.'},
      {id:'loop',type:'javascript',pattern:'for\\\\s*\\\\(',message:'Loop over the array.'},
    ],
    objective:['Create arrays and objects','Read object properties','Loop over a collection'],
  }),
  lesson({
    id:'js-4', courseId:'js', slug:'dom-events', title:'DOM selection and events', summary:'Respond to a learner action by updating the page.',
    order:4, minutes:24,
    starter:{html:`<button id=\"like\">Like</button>\n<p id=\"count\">0 likes</p>`,css:'',js:`// Connect an event listener`},
    solution:{html:`<button id=\"like\">Like</button>\n<p id=\"count\">0 likes</p>`,css:'',js:`const button = document.querySelector("#like");\nconst count = document.querySelector("#count");\nlet likes = 0;\nbutton.addEventListener("click", () => { likes += 1; count.textContent = likes + " likes"; });`},
    checks:[
      {id:'query',type:'javascript',pattern:'querySelector',message:'Select an element with querySelector.'},
      {id:'event',type:'javascript',pattern:'addEventListener',message:'Add an event listener.'},
      {id:'update',type:'javascript',pattern:'textContent',message:'Update visible text with textContent.'},
    ],
    objective:['Select a DOM element','Listen for a click','Update page content'],
    blockExtra:[{type:'diagram',diagram:'dom-event'}],
  }),

  lesson({
    id:'html-capstone',courseId:'html',slug:'accessible-profile-project',title:'Capstone: Accessible personal profile',summary:'Build a complete personal profile page with biography, links, image text, and a contact form.',
    order:5,minutes:45,type:'capstone',
    starter:{html:`<header><h1>My profile</h1></header>\n<main>\n  <section><h2>About me</h2><p>Write a short biography.</p></section>\n</main>\n<footer>Contact</footer>`,css:'body{font-family:system-ui;margin:0}main,header,footer{padding:1.5rem}',js:''},
    solution:{html:`<header><h1>Sam's Learning Profile</h1></header>\n<nav aria-label=\"Profile\"><a href=\"#about\">About</a><a href=\"#contact\">Contact</a></nav>\n<main><section id=\"about\"><h2>About me</h2><img src=\"https://placehold.co/160\" alt=\"Original avatar representing Sam\"><p>I am learning to build welcoming websites.</p></section><section id=\"contact\"><h2>Contact</h2><form><label for=\"email\">Email</label><input id=\"email\" type=\"email\" required><button type=\"submit\">Send</button></form></section></main>\n<footer>Built with care</footer>`,css:'body{font-family:system-ui;margin:0}header,nav,main,footer{padding:1.5rem}form{display:grid;gap:.5rem;max-width:20rem}',js:''},
    checks:[
      {id:'biography',type:'dom',selector:'main section p',requirement:'exists',message:'Add a biography paragraph.'},
      {id:'image',type:'dom',selector:'img[alt]',requirement:'exists',message:'Include an accessible profile image.'},
      {id:'form',type:'dom',selector:'form input[required]',requirement:'exists',message:'Create a contact form with a required input.'},
      {id:'landmarks',type:'dom',selector:'header, nav, main, footer',requirement:'exists',message:'Use header, nav, main, and footer landmarks.'},
    ],
    objective:['Combine semantic structure','Present a useful biography','Build an accessible contact form'],
  }),
  lesson({
    id:'css-capstone',courseId:'css',slug:'responsive-profile-project',title:'Capstone: Responsive small-business page',summary:'Create a responsive service landing page with typography, cards, and a mobile layout.',
    order:5,minutes:50,type:'capstone',
    starter:{html:`<header><h1>Harbour Coffee</h1></header>\n<main><section class=\"services\"><article>Fresh coffee</article><article>Friendly team</article></section></main>`,css:`body{margin:0;font-family:system-ui}.services{display:grid}`,js:''},
    solution:{html:`<header><h1>Harbour Coffee</h1></header><main><section class=\"services\"><article><h2>Fresh coffee</h2></article><article><h2>Friendly team</h2></article></section></main>`,css:`body{margin:0;font-family:system-ui}header{padding:2rem}.services{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;padding:2rem}@media(max-width:600px){.services{grid-template-columns:1fr;padding:1rem}}`,js:''},
    checks:[
      {id:'header',type:'css',selector:'header',property:'padding',requirement:'exists',message:'Give the header clear spacing.'},
      {id:'grid',type:'css',selector:'services',property:'grid-template-columns',requirement:'exists',message:'Lay out the services as columns.'},
      {id:'gap',type:'css',selector:'services',property:'gap',requirement:'exists',message:'Separate the service cards.'},
      {id:'mobile',type:'css',selector:'@media',property:'max-width',requirement:'exists',message:'Add a mobile media query.'},
    ],
    objective:['Build a reusable card layout','Style readable typography','Adapt to mobile screens'],
  }),
  lesson({
    id:'js-capstone',courseId:'js',slug:'interactive-quiz-project',title:'Capstone: Interactive quiz',summary:'Create a small quiz that validates answers and updates feedback with JavaScript.',
    order:5,minutes:55,type:'capstone',
    starter:{html:`<h1>Quick Quiz</h1>\n<button id=\"answer\">HTML</button>\n<p id=\"feedback\">Choose an answer</p>`,css:'',js:`const answer = document.querySelector("#answer");\nanswer.addEventListener("click", () => {});`},
    solution:{html:`<h1>Quick Quiz</h1><button id=\"answer\" data-answer=\"HTML\">What structures a web page?</button><p id=\"feedback\">Choose an answer</p>`,css:'',js:`const answer = document.querySelector("#answer");\nconst feedback = document.querySelector("#feedback");\nanswer.addEventListener("click", () => { feedback.textContent = "Correct: HTML provides page structure."; });`},
    checks:[
      {id:'button',type:'javascript',pattern:'querySelector',message:'Select the quiz button.'},
      {id:'listener',type:'javascript',pattern:'addEventListener',message:'Handle an answer click.'},
      {id:'feedback',type:'javascript',pattern:'textContent',message:'Update the feedback text.'},
      {id:'question',type:'dom',selector:'#answer',requirement:'exists',message:'Include an answer button.'},
    ],
    objective:['Build a working interaction','Validate a learner choice','Update feedback accessibly'],
  }),
];

