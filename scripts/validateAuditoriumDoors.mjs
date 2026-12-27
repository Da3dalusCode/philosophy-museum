import assert from 'node:assert/strict';

export async function validateAuditoriumDoors({component, foyer, hall, house, move, plan, place}) {
  const {AuditoriumDoors} = await component('auditorium/doors');
  const {doorLeaf} = await component('auditorium/doorJoinery');
  const {MUSEUM_MAX_MOVEMENT_SPEED: speed} = await component('museumMovement');
  const drive = new AuditoriumDoors();
  const outside = drive.withColliders(foyer), inside = drive.withColliders(hall);
  const {door:u, halfLength:v} = house;
  const {eyeHeight:eye,playerRadius:radius} = foyer.layout;
  const leaf = doorLeaf();
  const {min,max} = leaf.boundingBox;
  assert(min.x === 0 && max.x === 2 && min.y === 0 && max.y >= 3.2);
  assert(min.z >= -.12 && max.z <= .12, 'Leaf beyond collision depth');
  const portal = foyer.entrances.find(e => e.id === 'auditorium').position;
  const start = {x:portal.x+2,z:portal.z,yaw:Math.PI/2,pitch:0};
  const step = (definition, pose) => move({definition, pose, readyHallEntryKeys:new Set(),
    input:{forward:1,strafe:0,walkingSpeed:speed},rawDelta:.05});
  const click = () => plan(outside, start, {...place(foyer,{...portal,x:portal.x+.14}),y:0});
  for (const offset of [-2+radius+.01,0,2-radius-.01]) {
    let p = {...start,z:start.z+offset};
    for (let frame=0;frame<16;frame++) {
      const result = step(outside,p);
      assert.equal(result.kind,'moved');
      p=result.pose;
      drive.step(u-offset,v+p.x-portal.x,eye,.05,false,false);
      assert.equal(drive.status,'closed');
      assert(p.x >= portal.x+radius+.12-1e-6,'Walk through closed door');
    }
    assert(p.x < portal.x+.55,'Stopped too soon');
  }
  assert(!click(),'Click through closed door');
  drive.enter();
  for (let i=0;i<25;i++) drive.step(u-8.08,v+10.75,eye,.1,false,false);
  assert.equal(drive.status,'preparing','Far left edge cancelled admission');
  assert.equal(drive.offset,0,'Visible before assembly');
  for (let i=0;i<7;i++) drive.step(u,v+2,eye,.1,true,false);
  assert(drive.offset > radius && drive.offset < 1.5 && click(),'Clear centre obstructed');
  const blocked = step(outside,{...start,x:portal.x+.48,z:portal.z+1.5});
  assert.equal(blocked.kind,'moved');
  assert(blocked.pose.x >= portal.x+radius+.12-1e-6,'Shoulder through a moving panel');
  assert.equal(step(outside,{...start,x:portal.x+.48}).kind,'transition');
  for (let i=0;i<150;i++) drive.step(u,v-.1,eye,.1,true,false);
  assert.equal(drive.status,'open','Closed on a stationary visitor');
  assert(drive.offset+min.x > 2,'Open leaf in the four-metre passage');
  assert.equal(step(inside,{x:v-.1,z:-u,yaw:-Math.PI/2,pitch:0}).kind,'transition');
  for (let i=0;i<10;i++) drive.step(u,v+3,eye,.1,true,false);
  assert.equal(drive.status,'closing');
  const partial=drive.offset;
  drive.step(u,v+.55,eye,.1,true,false);
  assert(drive.offset>partial,'Did not reopen on reversal');
  for (let i=0;i<30;i++) drive.step(0,v-2,eye,.1,true,false);
  assert.equal(drive.status,'closed');
  drive.step(u,v-1,eye+house.box,.1,true,false);
  assert.equal(drive.status,'closed','Upper stair operated ground-floor doors');
  drive.step(u,v-2,eye,.016,true,true);
  assert.equal(drive.status,'open','Reduced motion exit');
  for(let i=0;i<10;i++) drive.step(u,v+3,eye,.1,true,true);
  assert.equal(drive.status,'closed');
  drive.enter();
  drive.step(u,v+3,eye,.016,true,true);
  assert.equal(drive.status,'open','Reduced motion admission');
  for (let i=0;i<130;i++) drive.step(u,v+.05,eye,.1,true,false);
  assert.equal(drive.status,'open','Closed during threshold hold');
  leaf.dispose();
  console.log('Auditorium doors passed collision, partial clearance, readiness, reversal, exit and reduced motion.');
  return {hall:inside,foyer:outside};
}
