def sculpt(b,W,F,J,S):
    """S: wide shoulders (m), chest, arm, fore, lat, waist, trap, neck, thigh, calf, glute"""
    o=b.copy();p=b.copy();w=lambda *n:sum(W[:,bi[a]] for a in n);n=normals(p,F,np.arange(len(p)));ys,yc,yh=J['lsh'][1],J['chest'][1],J['hips'][1];torso=w('chest','spine','lclav','rclav','hips');up=w('chest','lclav','rclav');ax=np.abs(p[:,0]);sx=np.sign(p[:,0]);front=sm(-.1,.45,n[:,2]);back=sm(-.1,.45,-n[:,2]);d=np.zeros_like(p);y=p[:,1]
    k=torso*g(y,(yh+yc)/2+.03,.13);d[:,0]-=p[:,0]*S['waist']*k;d[:,2]-=np.maximum(p[:,2]-.02,0)*S['waist']*1.2*k*front
    d[:,0]+=sx*S['lat']*torso*g(y,ys-.15,.10)*sm(.06,.13,ax);d[:,2]-=S['lat']*.45*torso*back*g(y,ys-.12,.10)*g(ax,.09,.06)
    cy=ys-.085;v=np.where(y<cy,g(y,cy,.045),g(y,cy,.085));h=np.exp(-(np.abs(ax-.082)/.068)**3);d[:,2]+=S['chest']*up*front*v*h;d[:,1]-=S['chest']*.12*up*front*v*h
    # abdominals: two columns, three rows, with a groove down the middle
    if S['chest']>0:
        top,nav=cy-.075,yh+.075;m=torso*front*sm(top+.02,top-.02,y)*sm(nav-.06,nav-.01,y)
        for r in(top-.028,top-.083,top-.140):d[:,2]+=.0045*m*g(ax,.036,.022)*g(y,r,.021)
        d[:,2]-=.0035*m*g(ax,0,.008)
    c=(J['neck']+J['head'])/2;k=(w('neck')+.35*up*sm(ys,ys+.06,y))*sm(J['head'][1]+.05,J['head'][1]-.03,y);d[:,0]+=p[:,0]*S['neck']*k;d[:,2]+=(p[:,2]-c[2]+.01)*S['neck']*k
    k=(up+w('neck')*.5)*g(ax,.085,.045)*sm(ys-.04,ys+.05,y);d[:,1]+=S['trap']*k;d[:,2]-=S['trap']*.3*k*back
    arm=w('luarm','llarm','lhand','ruarm','rlarm','rhand');cl=w('lclav','rclav');d[:,0]+=sx*S['wide']*np.clip(arm+cl*sm(.02,.14,ax)+w('chest')*sm(.05,.17,ax)*sm(yc,ys-.02,y),0,1)
    d[:,2]-=S['glute']*w('hips','lthigh','rthigh')*back*g(y,J['lhip'][1]-.03,.075)*g(ax,.085,.06)
    for s in'lr':
        e=1 if s=='l' else -1
        def limb(a,b_,bone):u=J[b_]-J[a];L=np.linalg.norm(u);u=u/L;q=p-J[a];t=q@u/L;r=q-np.outer(q@u,u);return t,r/(np.linalg.norm(r,axis=1,keepdims=True)+1e-6),W[:,bi[bone]]
        t,q,k=limb(s+'sh',s+'el',s+'uarm');fr=sm(-.2,.8,q[:,2]);bk=sm(-.2,.8,-q[:,2]);out=sm(-.1,.8,q[:,0]*e);d+=q*(S['arm']*k*(.006+.016*fr*g(t,.60,.22)+.016*bk*g(t,.42,.24)+.006*g(t,.5,.32)))[:,None];near=np.clip(k+W[:,bi[s+'clav']]*.8,0,1);d+=q*(S['arm']*near*.018*g(t,.16,.20)*(.3+.7*np.maximum(out,.75*np.maximum(fr,bk))))[:,None]
        t,q,k=limb(s+'el',s+'wr',s+'larm');d+=q*(S['fore']*k*.012*g(t,.24,.24))[:,None]
        t,q,k=limb(s+'hip',s+'kn',s+'thigh');d+=q*(S['thigh']*k*(.010*g(t,.45,.32)+.010*sm(-.1,.8,q[:,2])*g(t,.62,.25)))[:,None]
        t,q,k=limb(s+'kn',s+'an',s+'shin');d+=q*(S['calf']*k*(.003+.015*sm(-.2,.8,-q[:,2]))*g(t,.27,.20))[:,None]
    return o+relax(d,F,1.,6)
