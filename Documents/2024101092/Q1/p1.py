roll_no= list((2,0,2,4,1,0,1,0,9,2))
prime = list(filter(lambda x:(int(x) % 2 > 0 or x==2)and (int(x) % 3 > 0 or x == 3) and int(x) != 1,roll_no ))
print(prime)