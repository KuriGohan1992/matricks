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
    columns.onchange = () => {createMatrix(rows.value, columns.value, matrix)};
    rows.onchange = () => {createMatrix(rows.value, columns.value, matrix)};
    createMatrix(3, 3, matrix);
});

function createMatrix(r, c, container) {

    container.innerHTML = '';
    container.style.setProperty('--rows', r);
    container.style.setProperty('--columns', c);

    for(let i=0; i<r; i++) {
        for(let j=0; j<c; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.placeholder = '0';
            input.dataset.r = i;
            input.dataset.c = j;
            container.appendChild(input);
        }
    }
}