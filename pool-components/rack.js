export const buildRack = (matter)=>{

const cueBall = matter.Bodies.circle(206, 200, 7,  {restitution: .98, 
    friction: 0,
    frictionStatic: 0,
    frictionAir: .005,
    isStatic: false,
    render: {
        fillStyle: "#fff",
        strokeStyle: '#000',
        lineWidth: 1
    }
})

const balls = [];
let column = 550
let row = 178
const colors = ['#2fa1ff','#FFA500',];
for(let x = 0; x < 15; x++){
    const color = colors[x % colors.length];
    if(x == 10){
    balls.push(matter.Bodies.circle(row,column,7, {
        restitution: .98,
        friction: 0,
        frictionStatic: 0,
        frictionAir: .005,
        label: '8ball',
        render: {
            fillStyle: '#000',
            strokeStyle: '#000',
            lineWidth: 1
        }
    }))
    }else{
    balls.push(matter.Bodies.circle(row,column,7, {
        restitution: .98,
        friction: 0,
        frictionStatic: 0,
        frictionAir: .005,
        label: 'ball',
        render: {
            fillStyle: color,
            strokeStyle: '#000',
            lineWidth: 1
        }
    }))
    }
    row += 14
    if(x === 4){
        row -= 63
        column -= 14
    }
    if(x === 8){
        row -= 49
        column -= 14
    }
    if(x === 11){
        row -= 35
        column -= 14
    }
    if(x === 13){
        row -= 21
        column -= 14
    }
}

  return balls;
}