# Practical 3: loops and functions
def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True


if __name__ == "__main__":
    limit = int(input("Print primes up to: "))
    print([n for n in range(limit + 1) if is_prime(n)])
