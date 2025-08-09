const data = {
    lastIdx: 0,
    tags: {
        addedVal: document.getElementById('addedVal'),
        teamInputs: document.querySelectorAll('input[name="team"]'),
        boardWrapper: document.getElementById('boardWrapper'),
        wrapper: document.getElementById('wrapper'),
        board: null,
        cells: null,
        controller: document.getElementById('controller'),
        aside: document.getElementById('aside'),
        alertTxt: document.querySelectorAll('#aside [data-id]'),
    },
    positionValue: 0,
    teams: {
        team1: {
            curPosition: 0,
            color: '#ff0',
            score: 0,
            tmpScore: 0,
        },
        team2: {
            curPosition: 0,
            color: '#0ff',
            score: 0,
            tmpScore: 0,
        }
    },
    timeout: null,
    turn: '1221',
    turnIdx: 0,
    cellArr: [],
    specialArr: [],
}

createBoard(8);
function createBoard(cellCnt = 10){
    data.tags.teamInputs.forEach((input) => {
        input.checked = false;
        if(input.value === 'team' + data.turn[data.turnIdx]){
            input.checked = true;
        }
    })

    
    
    data.lastIdx = (cellCnt ** 2 - (cellCnt - 2) ** 2) - 1;

    if(data.lastIdx === -1) data.lastIdx = 0;

    const board = document.getElementById('board');
    data.tags.board = board;
    // board.style.cssText = `
    //     grid-template-rows: repeat(${cellCnt}, 360px);
    //     grid-template-columns: repeat(${cellCnt},360px);
    // `;
    board.style.cssText = `
        grid-template-rows: repeat(${cellCnt}, 360px);
        grid-template-columns: repeat(${cellCnt},360px);
    `;

    let idx = 0;
    for(let i = 0; i < cellCnt ** 2; i++){
        const div = document.createElement('div');
        if(i < cellCnt || (cellCnt ** 2) - cellCnt <= i){   //위 아래
            div.classList.add('cell');
        }else if(i % cellCnt === 0 || i % cellCnt === cellCnt - 1){ // 그 외 양 옆
            div.classList.add('cell');
        }

        board.appendChild(div);
    }

    const cells = board.querySelectorAll('.cell');
    data.tags.cells = cells;

    let isLeft = true;
    const total = 5 + ((cellCnt - 2) * 5);

    let leftValue;

    cells.forEach((cell, idx) => {
        data.cellArr.push(idx);

        if(idx < cellCnt){
            // cell.textContent = idx;
            cell.dataset.idx = idx++;
        }else if(cells.length - cellCnt < idx + 1){
            if(leftValue){
                // cell.textContent = leftValue;
                cell.dataset.idx = leftValue--;
            }else{
                // cell.textContent = cells.length - idx + 1;
                cell.dataset.idx = cells.length - idx + 1;
            }
        }else{
            if(isLeft){
                if(leftValue === undefined) leftValue = cellCnt + 4 + ((cellCnt - 3) * 3)

                // cell.textContent = leftValue;
                cell.dataset.idx = leftValue;
            }else{
                // cell.textContent = total - leftValue;
                cell.dataset.idx = total - leftValue--;
                // leftValue--;
            }

            isLeft = !isLeft;
        }

    })

    createSpecialCell();
}

function setPositionValue(val){
    data.positionValue += +val;

    data.tags.addedVal.textContent = data.positionValue;
}

function applyValue(){
    const targetTeam = document.querySelector('[name="team"]:checked');

    const msg = `"${targetTeam.closest('.team-card').querySelector('input[type="text"]').value}"의 점수를 수정하시겠습니까?`;

    if(confirm(msg)){
        data.teams[targetTeam.value].tmpScore += data.positionValue;
        // data.teams[targetTeam.value].score += data.positionValue;
        data.teams[targetTeam.value].curPosition = data.teams[targetTeam.value].score % data.lastIdx;

        effect(targetTeam.value, () => {
            data.positionValue = 0;
            data.tags.addedVal.textContent = data.positionValue;

            const teamsLen = document.querySelector('[data-id="' + targetTeam.value + '"]').parentElement.childNodes.length;

            data.tags.alertTxt.forEach((t) => {
                t.classList.remove('active');
            })

            if(teamsLen === 2){
                document.querySelector('[data-id="catch"]').classList.add('active');
                data.tags.aside.classList.add('active');
                
                setTimeout(() => {
                    data.tags.aside.classList.remove('active');

                    const otherTeam = 'team' + (targetTeam.value === 'team1' ? 2 : 1);
    
                    data.positionValue = -2;
                    data.teams[otherTeam].tmpScore -= 2;
    
                    effect(otherTeam, () => {
                        data.positionValue = 0;
                        data.tags.addedVal.textContent = data.positionValue;
    
                        for(let key in data.teams){
                            document.getElementById(key + 'Score').textContent = data.teams[key].score;
                        }
                    });
                }, 2000)
            }

            //스페셜 칸
            const specialCell = document.querySelector('[data-id="' + targetTeam.value + '"]').closest('[data-special]');
            if(specialCell){
                const specialValue = +specialCell.dataset.special;

                document.querySelector('[data-id="' + (specialValue > 0 ? 'booster' : 'banana') + '"]').classList.add('active');
                data.tags.aside.classList.add('active');

                setTimeout(() => {
                    data.tags.aside.classList.remove('active');

                    data.positionValue = specialValue;
                    data.teams[targetTeam.value].tmpScore += specialValue;
    
    
                    setTimeout(() => {
                        effect(targetTeam.value, () => {
                            data.positionValue = 0;
                            data.tags.addedVal.textContent = data.positionValue;
    
                            for(let key in data.teams){
                                document.getElementById(key + 'Score').textContent = data.teams[key].score;
                            }
                        });
                    }, 200);
                }, 2000);
            }

            for(let key in data.teams){
                document.getElementById(key + 'Score').textContent = data.teams[key].score;
            }
            
            //팀(턴) 바꾸기
            data.turnIdx++;
            data.tags.teamInputs.forEach((input) => {
                input.checked = false;
                if(input.value === 'team' + data.turn[loop2(data.turnIdx, data.turn.length)]){
                    input.checked = true;
                }
            })
        });
    }
}

//말 초기화
effect('team1');
effect('team2');

function effect(team, callback){
    
    const targetTeam = document.querySelector('[data-id="' + team + '"]');
    if(!targetTeam){
        const div = document.createElement('div');
        div.dataset.id = team;
        div.classList.add('common-team');
        div.classList.add(team);

        document.querySelector('[data-idx="' + (data.teams[team].curPosition) + '"]').appendChild(div);

        return;
    }

    if(data.positionValue === 0){
        data.turnIdx++;
        data.tags.teamInputs.forEach((input) => {
            input.checked = false;
            if(input.value === 'team' + data.turn[loop2(data.turnIdx, data.turn.length)]){
                input.checked = true;
            }
        });
        
        return;
    }

    const dir = data.positionValue < 0 ? -1 : 1;
    
    data.teams[team].score += (1 * dir);    //스코어 값 변경(데이터)
    document.querySelector('[data-idx="' + loop2(data.teams[team].score, data.cellArr.length) + '"]').appendChild(targetTeam);

    if(data.teams[team].tmpScore !== data.teams[team].score){
        data.timeout = setTimeout(() => {
            effect(team, callback);
        }, 200);
    }else{
        window.clearTimeout(data.timeout);
        if(typeof callback === 'function') callback();
    }
}


function loop2(n, len){
    return ((n % len) + len) % len;
}

window.onresize = resize;

resize();

function resize(){
    const windowWidth = window.innerWidth;
    const windowHeight =  window.innerHeight;
    const baseSize = windowWidth > windowHeight ? windowHeight : windowWidth;

    const scaleValue = (baseSize - 250) / data.tags.board.clientWidth;   //뭐로 볼껀지 수치 바꿔주기
    data.tags.wrapper.style.transform = `scale(${scaleValue})`;
    data.tags.controller.style.width = (data.tags.board.clientWidth - (360 * 2)) + 'px';
}

function getRandomInt(mn, mx){
    return Math.floor(Math.random() * (mx - mn + 1)) + mn;
}

function createSpecialCell(){
    const specialValArr = [-3, -2, -1, 1, 2, 3];
    
    for(let i = 0; i < data.cellArr.length; i++){
        if(i < 1) continue; //출발지
        const specialVal = specialValArr[getRandomInt(0, specialValArr.length - 1)];
        if(data.specialArr[i] === undefined){
            data.specialArr[i] = specialVal;
            data.specialArr[loop2(i + specialVal, data.cellArr.length)] = 0;
        }
    }

    data.specialArr.forEach((s, idx) => {
        if(s !== 0){
            const targetCell = document.querySelector('[data-idx="' + idx + '"]');
            targetCell.dataset.special = s;
        }
    })
}