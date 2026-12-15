import math
# проекция карты «Битва под Москвой»: Меркатор, окно lon 27.5–47.5, lat 49.5–59.5; ширина карты 1000 единиц
LON0, LON1, LAT0, LAT1 = 27.5, 47.5, 49.5, 59.5
MAP_W = 1000
KS = MAP_W / math.radians(LON1 - LON0)
CLON = (LON0 + LON1) / 2
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLAT = math.degrees(math.atan(math.sinh((mer(LAT0) + mer(LAT1)) / 2)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat):
    return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def unproj(x, y):
    lon = CLON + math.degrees((x-MAP_W/2)/KS)
    lat = math.degrees(math.atan(math.sinh(mer(CLAT) - (y-MAP_H/2)/KS)))
    return lon, lat
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm,(lo,la) in dict(moscow=(37.62,55.75),vyazma=(34.29,55.21),bryansk=(34.37,53.25),orel=(36.07,52.97),tula=(37.62,54.19),kalinin=(35.9,56.86),klin=(36.73,56.33),khimki=(37.4,55.9),smolensk=(32.04,54.78),rzhev=(34.33,56.26),mozhaisk=(36.03,55.51),kaluga=(36.26,54.51)).items():
        print(nm, [round(v,1) for v in proj(lo,la)])
    for nm,(lo0,lo1,la0,la1,z) in dict(ov=(LON0-0.3,LON1+0.3,LAT0-0.3,LAT1+0.3,7), mos=(33.0,41.5,53.2,57.6,8)).items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        print(nm,z,'x',int(x0),int(x1),'y',int(y0),int(y1),'n',(int(x1)-int(x0)+1)*(int(y1)-int(y0)+1))
