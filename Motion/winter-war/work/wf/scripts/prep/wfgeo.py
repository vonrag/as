import math
# проекция карты «Зимняя война»: Меркатор, как d3.geoMercator().center(CENTER).scale(KS).translate([MAP_W/2, MAP_H/2])
MAP_W, MAP_H = 1000, 1192
KS = 1508.0
CLON, CLAT = 25.0, 62.1
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
def proj(lon, lat):
    return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def unproj(x, y):
    lon = CLON + math.degrees((x-MAP_W/2)/KS)
    lat = math.degrees(math.atan(math.sinh(mer(CLAT) - (y-MAP_H/2)/KS)))
    return lon, lat
def tile_xy(lon, lat, z):
    n = 2**z
    x = (lon+180)/360*n
    y = (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
    return x, y
if __name__ == '__main__':
    print('map corners', unproj(0,0), unproj(MAP_W,MAP_H))
    for nm,(lo,la) in dict(lenin=(30.3,59.94),vyborg=(28.75,60.71),hanko=(22.95,59.82),berlin=(13.4,52.5),murm=(33.1,68.97),petsamo=(31.2,69.5),suomus=(28.9,65.0),helsinki=(24.94,60.17)).items():
        print(nm, [round(v,1) for v in proj(lo,la)])
    # диапазоны тайлов
    for nm,(lo0,lo1,la0,la1,z) in dict(ov=(5.5,44.5,49.0,71.6,7), fin=(18.5,35.5,59.0,70.8,8), isth=(26.8,32.6,59.4,61.8,9)).items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        print(nm,z,'x',int(x0),int(x1),'y',int(y0),int(y1),'n',(int(x1)-int(x0)+1)*(int(y1)-int(y0)+1))
