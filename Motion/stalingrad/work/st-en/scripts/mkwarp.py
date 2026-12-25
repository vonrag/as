import json,re
A=json.load(open('src/audio-words.json'))
n=lambda w:re.sub(r'[^0-9a-z]','',w.lower())
N=[n(x['w']) for x in A]
used=-1
def at(ph):
    global used
    p=[n(x) for x in ph.split()]
    for i in range(used+1,len(N)-len(p)+1):
        if N[i:i+len(p)]==p: used=i; return A[i]['s']
    raise SystemExit('нет: '+ph)
P=[("November",0.0),("ninety",3.6),("In two",6.3),("an entire",7.8),("How do",10.5),("Summer",13.5),("Germany attacks",15.3),("oil",17.8),("Stalingrad is only",19.2),("cover",20.6),("But Hitler",22.2),
("On July",26.7),("On August",29.0),("set",32.1),("tanks reach",33.6),("Volga just",34.5),("Paulus's",35.9),("The city is held",39.8),("Chuikov's",42.0),("pinned",43.2),("They fight",46.1),("Mamayev",49.7),("Reinforcements",52.6),
("But the Germans",56.5),("Their flanks",58.4),("Romanians",60.0),("reserves",62.7),("The Red Army is preparing",64.7),("Uranus",66.8),("On November nineteenth",67.7),("strikes",69.2),("The Romanian",72.3),("On November twenty-third",74.2),("Kalach",77.9),("About two hundred",78.9),
("Göring",82.8),("but there",85.7),("In December",87.2),("Manstein",88.5),("fifty",91.5),("Cold",93.4),
("On January",95.9),("Paulus surrenders",98.0),("The day before",99.8),("field marshal",101.6),("No German",103.1),("On February",106.9),("About ninety",110.3),("Two hundred days",113.0),("two million",115.9),("For the first",118.8),("the initiative",122.5),("So what",126.1),("the stand",127.8),("the strike",129.4)]
out=[[0,0]]
for ph,o in P:
    t=at(ph)
    if o==0: out[0]=[0,0]; continue
    out.append([round(t,3),o])
out.append([A[-1]['e'],130.48])
for a,b in zip(out,out[1:]):
    r=(b[1]-a[1])/(b[0]-a[0]); 
    if r<0.5 or r>1.6: print('крутой наклон',a,b,round(r,2))
json.dump(out,open('src/warp.json','w'))
print(len(out),out[-3:])
