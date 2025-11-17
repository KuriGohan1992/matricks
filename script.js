function $g(s) {return document.getElementById(s);}
function $q(s) {return document.querySelector(s);}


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
    }, 3200)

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
            if (n > 6) {
                input.value = 6;
                alert('Matrices larger than 6 is not supported');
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
    clear.onclick = () => {
        setMatrix(rows.value, columns.value, 'clear'); 
        clearAnswers();
    };

    const determinant = $g('determinant');
    determinant.onclick = () => {
        clearAnswers();
        getDeterminantAnswer(rows.value, columns.value, matrix);
    };

    const inverse = $g('inverse');
    inverse.onclick = () => {
        clearAnswers();
        getInverseAnswer(rows.value, columns.value, matrix);
    }

});

function clearAnswers() {
    $g('answer').innerHTML = ''
    $g('answer-label').innerHTML = ''
}

function toFraction(x) {
    try {
        const f = math.format(math.fraction(x), { fraction: "ratio" }).split('/');
        return {numerator: Number(f[0]), denominator: Number(f[1])};
    } catch {
        return x.toString();
    }
}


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
                $q(`input[data-r='${i}'][data-c='${j}']`).value = Math.round(Math.random()*9) - 4;
            }
        }
    } else if (type === 'clear') {
        for(let i=0; i<r; i++) {
            for(let j=0; j<c; j++) {
                $q(`input[data-r='${i}'][data-c='${j}']`).value = '';
            }
        }
    }
}

function readMatrix(r, c, mat) {
    let A = []
    for(let i=0; i<r; i++) {
        let row = [];
        for(let j=0; j<c; j++) {
            const input = $q(`input[data-r='${i}'][data-c='${j}']`).valueAsNumber;
            if (isNaN(input)) {
                alert('Please fill-in all input fields')
                return
            } 
            row.push(input)
        }
        A.push(row);
    }
    return A;
}

function fracToLatex(n, d) {
    return `\\frac{${n}}{${d}}`;
}

function cleanNumber(x) {
    const eps = 1e-10;
    if (x < eps) {
        console.log(`${x} converted to 0`);
        return 0;
    }
    if (Math.abs(Math.round(x) - x) < eps) {
        console.log(`${x} converted to ${Math.round(x)}`)
        return Math.round(x);
    }
    return x;

}

// function matrixToLatex(A) {
//     const matrix = A.map(r => r.map(c => String(c)).join(' & ')).join(' \\\\ ');
//     return `\\begin{bmatrix} ${matrix} \\end{bmatrix}`;
// }

function matrixToLatex(A) {
    const matrix = A.map(r => r.map(
        c => {
            const f = toFraction(c);
            if (f.denominator === 1) {
                return cleanNumber(c);
            } else {
                return fracToLatex(f.numerator, f.denominator);
            }
        }
    ).join(' & ')).join(' \\\\[0.5em] ');
    return `\\begin{bmatrix} ${matrix} \\end{bmatrix}`;

}

function getDeterminantAnswer(r, c, mat) {
    const answer = $g('answer');
    if (r !== c) {
        answer.innerHTML = '<h3>Cannot compute determinant for non-square matrices</h3>'
        return
    }
    const A = readMatrix(r, c, mat);
    const matrix = A.map(r => r.map(c => String(c)).join(' & ')).join(' \\\\ ');
    katex.render(`\\displaystyle \\begin{vmatrix} ${matrix} \\end{vmatrix} = ${math.det(A)}`, answer);
    return 
}

function getInverseAnswer(r, c, mat) {
    const answer = $g('answer');
    const label = $g('answer-label');
    if (r !== c) {
        answer.innerHTML = '<h3>Cannot compute inverse for non-square matrices</h3>'
        return
    }
    const A = readMatrix(r, c, mat);
    if (math.det(A) === 0) {
        answer.innerHTML = '<h3>Determinant = 0, cannot compute inverse</h3>'
        return
    }

    katex.render('A^{-1} = ', label);
    katex.render(matrixToLatex(math.inv(A)), answer)
}