     // Lift feet into a staggered crouch. The staff sweeps back in the turn, then rests on the waterline.
     const a=flight(q,t),air=1-S(t,1.018,1.193);
     const load=gate(t,1.08,1.246,1.253,1.669),stretch=gate(t,.54,.9,.93,1.127);
     const rest=gate(t,1.62,2.15,2.72,3.72),nod=gate(t,2.25,2.46,2.53,2.95);
     center=a.x;floor=a.y;span*=a.s;alpha*=S(t,.01,.15);
     root.rotation.y+=(-1.31+1.63*S(t,.25,.93)-.32*S(t,.93,1.38))*air-.215*load+.072*rest;
     body.x+=.495*air-.22*stretch+.415*load-.055*rest;
     body.y+=.34*air-.31*load-.135*rest;body.z-=.085*air+.09*load;
     look.x-=.37*air-.146*stretch+.28*load-.082*nod;
     look.y-=.23*air-.25*load-.11*rest;look.z-=.087*rest;
     u.x-=.59*air+.31*load;u.z+=.23*air+.32*load+.07*rest;
     l.x-=.23*air+.12*rest;g.x+=.38*air+.24*load;
     g.z+=1.04*air+.32*load-.088*rest;
     if(rig.staffHalf)arm.grip.bone.rotateY(-1.01*air-.325*load+.08*rest);
     push.x+=.84*air-.64*stretch-.4*load-.17*rest;
     push.z-=.67*air+.58*load+.17*rest;bend.x-=.62*air+.24*load+.15*rest;
     tail.bone.rotation.y+=.712*air+.39*load;
     sash.bone.rotation.x+=.56*air+.44*load;
     pelvis.bone.position.y-=.151*air-.1*stretch+.157*load;
     for(const leg of limbs){
       const fore=leg.side>0;
       leg.thigh.bone.rotation.x-=(fore?1.04:.48)*air+(fore?.54:.69)*load-.48*stretch;
       leg.thigh.bone.rotation.z+=(fore?1:-1)*(.20*air+.142*load);
       leg.calf.bone.rotation.x+=(fore?1.31:1.145)*air+(fore?1.03:1.18)*load-.74*stretch;
     }
   }else{
     // The reflection moves before the person. A single sweep of the sleeve parts the mist.
     const drift=1-S(t,.46,2.16),reach=gate(t,1.04,1.91,2.14,3.22);
     const turn=1-S(t,1.04,2.17),lean=gate(t,2.29,3.08,3.63,4.65);
     center+=H*(.059*drift-.017*lean);span*=1-.064*drift+.036*lean;
     alpha*=S(t,.04,.48);
     root.rotation.y+=-1.53*turn+.155*reach;
     body.y-=.43*turn+.14*reach;body.x+=.105*lean;
     look.y+=.49*turn+.167*reach;look.z-=.12*lean+.066*reach;
     look.x+=.218*turn-.05*lean;
     push.z-=.25*reach;push.x-=.3*reach+.31*lean;bend.x-=.44*reach+.28*lean;
     u.z+=.51*reach;u.x-=.71*reach+.13*lean;
     l.x-=.76*reach+.22*lean;
     if(rig.hem)rig.hem.bone.rotation.y+=.46*turn;
     sash.bone.rotation.z+=.49*reach;
   }
