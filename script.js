function $g(s) {return document.getElementById(s);}


document.addEventListener('DOMContentLoaded', () => {
    const q = document.getElementById('matrix-bg');
    s = window.screen;
    w = q.width = s.width;
    h = q.height = s.height;
    p = Array(256).join(1).split(''),
    c = q.getContext('2d');
    m = Math;

    setInterval(() => {
        c.fillStyle = 'rgba(0,0,0,0.05)';
        c.fillRect(0,0,w,h);
        c.fillStyle = 'hsl(120, 100%, 65%)';
        p = p.map((v, i) => {
            r = m.random();
            const str = String.fromCharCode(m.floor(2720+r*33));
            c.fillText(str, i*20, v);
            v += 10;
            return v > 768 + r*1e4?0:v;
        });
    }, 33);

    setTimeout(() => {
        document.getElementById('overlay').style.opacity = '1';
    }, 4000)

    const rows = $g('rows');
    const columns = $g('columns');
    const matrix = $g('matrix');

    rows.value = 3;
    columns.value = 3;
    createMatrix(rows.value, columns.value, matrix);

    [rows, columns].forEach((input) => {
        input.onchange = () => {
            const n = input.valueAsNumber;
            if (!Number.isInteger(n)) {
                alert('Please enter a valid integer');
                input.value = 3;
            }
            if (n > 5) {
                input.value = 5;
                alert('Matrices larger than 5 is not supported');
            } else if (n < 2) {
                input.value = 2;
                alert('Please select a value of at least 2');
            } 
            createMatrix(rows.value, columns.value, matrix)
        };
    })

    const random = $g('random');
    random.onclick = () => {setMatrix(rows.value, columns.value, 'random')};
    const clear = $g('clear');
    clear.onclick = () => {setMatrix(rows.value, columns.value, 'clear')}
});

function createMatrix(r, c, mat) {
    mat.innerHTML = '';
    mat.style.setProperty('--rows', r);
    mat.style.setProperty('--columns', c);

    for(let i=0; i<r; i++) {
        for(let j=0; j<c; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.placeholder = '0';
            input.dataset.r = i;
            input.dataset.c = j;
            mat.appendChild(input);
        }
    }
}

function setMatrix(r, c, type) {
    if (type === 'random') {
        for(let i=0; i<r; i++) {
            for(let j=0; j<c; j++) {
                document.querySelector(`input[data-r='${i}'][data-c='${j}']`).value = Math.round(Math.random()*9) - 4;
            }
        }
    } else if (type === 'clear') {
        for(let i=0; i<r; i++) {
            for(let j=0; j<c; j++) {
                document.querySelector(`input[data-r='${i}'][data-c='${j}']`).value = '';
            }
        }
    }
}