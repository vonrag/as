import math
# проекция карты «Севастополь 1944»: Меркатор, окно lon 27–41, lat 40.5–47.5; ширина карты 1000 единиц (≈1,1 км на единицу у Севастополя)
LON0, LON1, LAT0, LAT1 = 27.0, 41.0, 40.5, 47.5
MAP_W = 1000
KS = MAP_W / math.radians(LON1 - LON0)
CLON = (LON0 + LON1) / 2
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLAT = math.degrees(math.atan(math.sinh((mer(LAT0) + mer(LAT1)) / 2)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat):
    return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
# растры: обзор (z6), Крым (z8), Севастополь (z11)
RBOX = {'ov': (LON0-0.3, LON1+0.3, LAT0-0.3, LAT1+0.3, 6), 'cr': (32.2, 36.9, 44.15, 46.45, 8), 'sev': (33.2, 34.05, 44.33, 44.88, 11)}
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm,(lo0,lo1,la0,la1,z) in RBOX.items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        print(nm,z,int(x0),int(x1),int(y0),int(y1),'n',(int(x1)-int(x0)+1)*(int(y1)-int(y0)+1))
