function $g(s) {return document.getElementById(s);}
function $q(s) {return document.querySelector(s);}


document.addEventListener('DOMContentLoaded', () => {
    const q = $g('matrix-bg');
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
        $g('overlay').style.opacity = '1';
        $g('title').style.opacity = '1';
    }, 3200)

    const title = $g('title');
    title.onclick = () => {
        const lessons = $g('lessons');
        if (lessons.style.display === 'none') {
            lessons.style.display = 'flex';
            $g('matrix-input').style.display = 'none';
            $g('matrix-answer').style.display = 'none';
            $g('matrix-solution').style.display = 'none';
        } else {
            lessons.style.display = 'none';
            $g('matrix-input').style.display = 'flex';
            $g('matrix-answer').style.display = 'flex';
            $g('matrix-solution').style.display = 'flex';
        }
    }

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
        const answer = $g('answer');
        if (rows.value !== columns.value) {
            answer.innerHTML = '<h3>Cannot compute determinant for non-square matrices</h3>'
            return
        }
        getDeterminantAnswer(rows.value, columns.value, matrix);
        getDeterminantSteps(readMatrix(rows.value, columns.value, matrix));
    };

    const inverse = $g('inverse');
    inverse.onclick = () => {
        clearAnswers();
        getInverseAnswer(rows.value, columns.value, matrix);
        getInverseSteps(readMatrix(rows.value, columns.value, matrix))
    }

    const rref = $g('rref');
    rref.onclick = () => {
        clearAnswers();
        getRrefSteps(readMatrix(rows.value, columns.value, matrix));
    }

});


function clearAnswers() {
    $g('answer').innerHTML = '';
    $g('answer-label').innerHTML = '';
    $g('solution').innerHTML = '';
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
    if (Math.abs(x) < eps) {
        // console.log(`${x} converted to 0`);
        return 0;
    }
    if (Math.abs(Math.round(x) - x) < eps) {
        // console.log(`${x} converted to ${Math.round(x)}`)
        return Math.round(x);
    }
    return x;

}

function matrixToLatexSimple(A) {
    const matrix = A.map(r => r.map(c => String(c)).join(' & ')).join(' \\\\ ');
    return `\\begin{bmatrix} ${matrix} \\end{bmatrix}`;
}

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

function matrixToDetLatex(A) {
    const matrix = A.map(r => r.map(c => String(c)).join(' & ')).join(' \\\\ ');
    return `\\begin{vmatrix} ${matrix} \\end{vmatrix}`;
}

function getDeterminantAnswer(r, c, mat) {
    const answer = $g('answer');
    const A = readMatrix(r, c, mat);
    katex.render(`${matrixToDetLatex(A)}= ${math.det(A)}`, answer);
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
    if (!A) return;
    if (math.det(A) === 0) {
        answer.innerHTML = '<h3>Matrix not invertible, determinant is zero.</h3>'
        return
    }

    katex.render('A^{-1} = ', label);
    katex.render(matrixToLatex(math.inv(A)), answer)
}




function getMinor(A, r, c) {
    let parent = []
    for(let i=0; i<A.length; i++) {
        if (i === r) continue;
        let child = [];
        for(let j=0; j<A.length; j++) {
            if (j !== c) child.push(A[i][j])
        }
        parent.push(child);
    }
    return parent;
}

function getInverseSteps(A) {
    const solution = $g('solution');
    solution.innerHTML = '';
    let steps = [];
    const n = A.length;

    if (n === 2) {
        const a = A[0][0];
        const b = A[0][1];
        const c = A[1][0];
        const d = A[1][1];     
        
        
        steps.push({label: 'Initial Matrix: ', step: `${matrixToLatex(A)}`});
        steps.push({label: 'Adjugate Formula for the Inverse of a 2×2 Matrix:', step: `${matrixToLatexSimple([['a', 'b'],['c', 'd']])}^{-1} = \\frac{1}{ad - bc}${matrixToLatexSimple([['d', '-b'],['-c', 'a']])}`});
        steps.push({label: 'Substitute the values:', step: `\\frac{1}{\\left (${a}\\right )\\left (${d}\\right ) - \\left (${b}\\right )\\left (${c}\\right )}${matrixToLatex([[d, -b],[-c, a]])}`});
        steps.push({label: 'Divide the Adjugate by the Determinant:', step: `\\frac{1}{${math.det(A)}}${matrixToLatex([[d, -b],[-c, a]])}`});
        steps.push({label: 'Final Answer:', step: `A^{-1} = ${matrixToLatex(math.inv(A))}`});
        
    } else {
        solution.innerHTML = `
        <img src="lock.png">        
        <h2 style="text-align:center;">Payment of $1.048596 is required to View Solution</h2>`
    }

    steps.forEach(step => {
        const bigWrapper = document.createElement('div');
        bigWrapper.className = 'bigWrapper';
        solution.appendChild(bigWrapper)

        const wrap = document.createElement('div');
        wrap.className = 'solution-step';
        katex.render(step.step, wrap, { throwOnError: false, displayMode: true });
        
        const label = document.createElement('div');
        label.className = 'solution-label';
        label.innerHTML = `${step.label}`;
        bigWrapper.appendChild(label);
        bigWrapper.appendChild(wrap);
    });
}

//pure human heart function so proud of this
function getDeterminantSteps(A) {
    const solution = $g('solution');
    solution.innerHTML = '';
    let steps = [];
    const n = A.length;

    steps.push({label: 'Initial Matrix: ', step: `${matrixToDetLatex(A)}`});
    if (n === 2) {
        const a = A[0][0];
        const b = A[0][1];
        const c = A[1][0];
        const d = A[1][1];     


        steps.push({label: 'Determinant formula of a 2x2 Matrix:', step: `${matrixToDetLatex([['a', 'b'],['c', 'd']])} = ad - bc`});
        steps.push({label: 'Substitute the values:', step: `${matrixToDetLatex(A)} = \\left (${a}\\right )\\left (${d}\\right ) - \\left (${b}\\right )\\left (${c}\\right )`});
        
    } else {
        let products = [];
        
        let formula = `a_{11}\\left | M_{11}\\right |`
        for(let i=2; i<=n; i++) {
            formula += i%2===0 ? '-' : '+';
            formula += ` a_{1${i}}\\left | M_{1${i}}\\right |`;
        }
        steps.push({label: `Cofactor Expansion formula for ${n}x${n} Matrix:`, step: formula});
        for(let i=1; i<=n; i++) {
            const minor = getMinor(A, 0, i-1);
            const product = A[0][i-1]*math.det(minor);
            const s = `a_{1${i}}\\left | M_{1${i}}\\right | = ${A[0][i-1]}${matrixToDetLatex(minor)} = \\left (${A[0][i-1]}\\right )\\left (${math.det(minor)}\\right) = ${product}`
            products.push(product); 

            steps.push({label: `Multiply the entry by its Minor’s Determinant:`, step: s});
        }

        formula = `\\left (${products[0]}\\right )`;
        for(let i=2; i<=n; i++) {
            formula += i%2===0 ? '-' : '+';
            formula += `\\left (${products[i-1]}\\right )`;
        }
        steps.push({label: `Substitute the values:`, step: `${formula} = ${math.det(A)}`});
    }
    steps.push({label: 'Final Answer:', step: `${matrixToDetLatex(A)} = ${math.det(A)}`});

    steps.forEach(step => {
        const bigWrapper = document.createElement('div');
        bigWrapper.className = 'bigWrapper';
        solution.appendChild(bigWrapper)

        const wrap = document.createElement('div');
        wrap.className = 'solution-step';
        katex.render(step.step, wrap, { throwOnError: false, displayMode: true });
        
        const label = document.createElement('div');
        label.className = 'solution-label';
        label.innerHTML = `${step.label}`;
        bigWrapper.appendChild(label);
        bigWrapper.appendChild(wrap);
    });
}


//ADMITTED AI-SLOP
function getRrefSteps(A) {
  // A: numeric 2D array (rows x cols)
  const solution = $g('solution');
  solution.innerHTML = '';

  // deep-copy A into fraction matrix M
  let M = A.map(row => row.map(v => math.fraction(v)));
  const rows = M.length;
  const cols = M[0].length;

  const steps = [];
  // initial
  steps.push({ label: 'Initial Matrix:', step: matrixToLatex(M) });

  let r = 0; // current row
  for (let c = 0; c < cols && r < rows; c++) {
    // find pivot in column c at or below row r
    let pivot = -1;
    for (let i = r; i < rows; i++) {
      if (!math.equal(M[i][c], math.fraction(0))) { pivot = i; break; }
    }
    if (pivot === -1) continue; // no pivot in this column

    // swap if pivot isn't on row r
    if (pivot !== r) {
      const tmp = M[r]; M[r] = M[pivot]; M[pivot] = tmp;
      steps.push({
        label: `Swap Row ${r+1} and Row ${pivot+1}:`,
        step: matrixToLatex(M)
      });
    }

    // scale pivot row to make pivot = 1
    const pivVal = M[r][c];
    if (!math.equal(pivVal, math.fraction(1))) {
        let inv;
        const i = toFraction(math.divide(math.fraction(1), pivVal));
        if (i.denominator === 1) {
            inv = i.numerator;
        } else {
            inv = `${i.numerator}/${i.denominator}`;
        }
      M[r] = M[r].map(x => math.multiply(x, inv));
      steps.push({
        label: `Scale Row ${r+1} by ${(inv.toString())}:`,
        step: matrixToLatex(M)
      });
    }

    // eliminate other rows (make other entries in column c zero)
    for (let i = 0; i < rows; i++) {
      if (i === r) continue;
      let factor
      const f = toFraction(M[i][c])
        if (f.denominator === 1) {
            factor = f.numerator;
        } else {
            factor = `${f.numerator}/${f.denominator}`;
        }
      if (!math.equal(factor, math.fraction(0))) {
        // Row i -> Row i - factor * Row r
        M[i] = M[i].map((val, idx) => math.subtract(val, math.multiply(factor, M[r][idx])));
        steps.push({
          label: `Row ${i+1} − (${factor.toString()})Row ${r+1}:`,
          step: matrixToLatex(M)
        });
      }
    }

    r++; // move to next row / pivot
  }

  // finished
  steps.push({ label: 'Final Answer:', step: matrixToLatex(M) });

  // Render into DOM like your determinant function
  steps.forEach(step => {
    const bigWrapper = document.createElement('div');
    bigWrapper.className = 'bigWrapper';
    solution.appendChild(bigWrapper);

    const labelEl = document.createElement('div');
    labelEl.className = 'solution-label';
    labelEl.innerHTML = step.label;
    bigWrapper.appendChild(labelEl);

    const wrap = document.createElement('div');
    wrap.className = 'solution-step';
    try {
      // displayMode true so matrices show nicely
      katex.render(`\\displaystyle ${step.step}`, wrap, { throwOnError: false, displayMode: true });
    } catch (e) {
      wrap.textContent = step.step;
    }
    bigWrapper.appendChild(wrap);
  });
  // return final RREF (as array of fractions) and steps for further use
  katex.render(`RREF(A) = `, $g('answer-label'));

  katex.render(steps.at(-1).step, $g('answer'));
  return { rref: M, steps };
}











// AI SLOP THAT I WON'T PASS
// function augmentedToLatex(Aug) {
//   // Aug is an n x (2n) array of math.fraction or numbers
//   const n = Aug.length;
//   // build column spec like "c c c | c c c" -> compacted to "ccc|ccc"
//   const leftCols = 'c'.repeat(n);
//   const rightCols = 'c'.repeat(n);
//   const colSpec = leftCols + '|' + rightCols;

//   const rowsTex = Aug.map(row => {
//     // convert each entry to a latex token (use fracToLatex if fraction-like)
//     const left = row.slice(0, n).map(v => {
//       if (v && v.isFraction) {
//         const s = v.toString(); // "p/q" or "k"
//         if (s.includes('/')) {
//           const [p,q] = s.split('/');
//           return `\\tfrac{${p}}{${q}}`;
//         }
//         return s;
//       }
//       return String(v);
//     }).join(' & ');

//     const right = row.slice(n).map(v => {
//       if (v && v.isFraction) {
//         const s = v.toString();
//         if (s.includes('/')) {
//           const [p,q] = s.split('/');
//           return `\\tfrac{${p}}{${q}}`;
//         }
//         return s;
//       }
//       return String(v);
//     }).join(' & ');
//     return `${left} & \\; & ${right}`.replace(' & \\; & ', ' & ');
//   }).join(' \\\\ ');

//   // Use array with a vertical bar between left and right blocks
//   return `\\left[\\begin{array}{${colSpec}} ${rowsTex} \\end{array}\\right]`;
// }

// function getInverseSteps(A) {
//   const solution = $g('solution');
//   solution.innerHTML = '';

//   // validate square
//   const n = A.length;

//   // create augmented matrix [A | I] as fractions
//   let Aug = [];
//   for (let i = 0; i < n; i++) {
//     const row = [];
//     for (let j = 0; j < n; j++) row.push(math.fraction(A[i][j]));
//     for (let j = 0; j < n; j++) row.push(math.fraction(i === j ? 1 : 0));
//     Aug.push(row);
//   }

//   const steps = [];
//   steps.push({ label: 'Initial Matrix:', step: matrixToLatex(A)});
//   steps.push({ label: 'Augmented [A | I]:', step: augmentedToLatex(Aug) });

//   // Gauss-Jordan on Augmented
//   let r = 0;
//   for (let c = 0; c < n && r < n; c++) {
//     // find pivot at or below r
//     let pivot = -1;
//     for (let i = r; i < n; i++) {
//       if (!math.equal(Aug[i][c], math.fraction(0))) { pivot = i; break; }
//     }
//     if (pivot === -1) continue; // no pivot in this column

//     // swap if needed
//     if (pivot !== r) {
//       const tmp = Aug[r]; Aug[r] = Aug[pivot]; Aug[pivot] = tmp;
//       steps.push({ label: `Swap row ${r+1} and row ${pivot+1}:`, step: augmentedToLatex(Aug) });
//     }

//     // normalize pivot to 1
//     const pivVal = Aug[r][c];
//     if (!math.equal(pivVal, math.fraction(1))) {
//       const inv = math.divide(math.fraction(1), pivVal);
//       Aug[r] = Aug[r].map(x => math.multiply(x, inv));
//       // show inv as fraction or integer nicely
//       const invDisplay = (inv && inv.isFraction) ? (inv.toString()) : String(inv);
//       steps.push({ label: `Scale row ${r+1} by ${invDisplay} (make pivot 1):`, step: augmentedToLatex(Aug) });
//     }

//     // eliminate other rows' column c entries
//     for (let i = 0; i < n; i++) {
//       if (i === r) continue;
//       const factor = Aug[i][c];
//       if (!math.equal(factor, math.fraction(0))) {
//         Aug[i] = Aug[i].map((val, idx) => math.subtract(val, math.multiply(factor, Aug[r][idx])));
//         const fdisp = (factor && factor.isFraction) ? factor.toString() : String(factor);
//         steps.push({
//           label: `Row ${i+1} → Row ${i+1} − (${fdisp})·Row ${r+1}:`,
//           step: augmentedToLatex(Aug)
//         });
//       }
//     }

//     r++;
//   }

//   // Check if left block is identity (invertible)
//   let leftIsI = true;
//   for (let i = 0; i < n; i++) {
//     for (let j = 0; j < n; j++) {
//       const val = Aug[i][j];
//       if (i === j) {
//         if (!math.equal(val, math.fraction(1))) leftIsI = false;
//       } else {
//         if (!math.equal(val, math.fraction(0))) leftIsI = false;
//       }
//     }
//   }

//   if (!leftIsI) {
//     steps.push({ label: 'Matrix is not invertible (left block is not identity).', step: augmentedToLatex(Aug) });
//     // render steps and return
//     steps.forEach(step => {
//       const bigWrapper = document.createElement('div');
//       bigWrapper.className = 'bigWrapper';
//       solution.appendChild(bigWrapper);

//       const labelEl = document.createElement('div');
//       labelEl.className = 'solution-label';
//       labelEl.innerHTML = step.label;
//       bigWrapper.appendChild(labelEl);

//       const wrap = document.createElement('div');
//       wrap.className = 'solution-step';
//       try { katex.render(`\\displaystyle ${step.step}`, wrap, { throwOnError: false, displayMode: true }); }
//       catch (e) { wrap.textContent = step.step; }
//       bigWrapper.appendChild(wrap);
//     });

//     // also show message in answer area
//     $g('answer-label').innerHTML = '';
//     $g('answer').innerHTML = '<h3>Matrix is singular — inverse does not exist.</h3>';
//     return { inverse: null, steps };
//   }

//   // extract inverse (right block)
//   const inv = Aug.map(row => row.slice(n));

//   steps.push({ label: 'Finished — right block is A^{-1}:', step: matrixToLatex(inv) });

//   // Render steps into DOM
//   steps.forEach(step => {
//     const bigWrapper = document.createElement('div');
//     bigWrapper.className = 'bigWrapper';
//     solution.appendChild(bigWrapper);

//     const labelEl = document.createElement('div');
//     labelEl.className = 'solution-label';
//     labelEl.innerHTML = step.label;
//     bigWrapper.appendChild(labelEl);

//     const wrap = document.createElement('div');
//     wrap.className = 'solution-step';
//     try { katex.render(`\\displaystyle ${step.step}`, wrap, { throwOnError: false, displayMode: true }); }
//     catch (e) { wrap.textContent = step.step; }
//     bigWrapper.appendChild(wrap);
//   });

//   // show compact answer preview
//   $g('answer-label').innerHTML = '';
//   katex.render(`A^{-1} =`, $g('answer-label'));
//   try {
//     katex.render(`\\displaystyle ${matrixToLatex(inv)}`, $g('answer'), { throwOnError: false, displayMode: true });
//   } catch (e) {
//     $g('answer').textContent = 'Inverse computed (preview unavailable)';
//   }

//   return { inverse: inv, steps };
// }