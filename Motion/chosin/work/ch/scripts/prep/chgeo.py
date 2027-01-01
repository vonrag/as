import math
# проекция карты «Chosin 1950»: Меркатор, окно lon 123–132, lat 34–43.6; ширина карты 1000 единиц
LON0, LON1, LAT0, LAT1 = 123.0, 132.0, 34.0, 43.6
MAP_W = 1000
KS = MAP_W / math.radians(LON1 - LON0)
CLON = (LON0 + LON1) / 2
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLAT = math.degrees(math.atan(math.sinh((mer(LAT0) + mer(LAT1)) / 2)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat): return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
# растры: вся карта (z9), дорога Хыннам — водохранилище (z12), перевал Фунчилин и холмы у Юдам-ни/Хагару (z13)
RBOX = {'ov': (LON0-0.1, LON1+0.1, LAT0-0.1, LAT1+0.1, 9), 'rd': (126.9, 127.8, 39.72, 40.68, 12), 'fp': (127.20, 127.40, 40.16, 40.31, 13), 'tk': (127.05, 127.36, 40.35, 40.56, 13)}
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm,(lo0,lo1,la0,la1,z) in RBOX.items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print('T',z,x,y)
