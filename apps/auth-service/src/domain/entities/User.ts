export class User {
  private constructor(
    public readonly id: string,
    public readonly fullName: string,
    public readonly email: string,
    public readonly phoneNumber: string | null,
    private readonly _passwordHash: string | null,
    public readonly isVerified: boolean,
    public readonly referralCode: string,
    public readonly joinedDate: Date,
    public readonly isAdmin: boolean,
    private readonly _refreshTokenHash: string | null,
    public readonly googleId: string | null,
    public readonly authProvider: "email" | "google",
  ) {}

  get passwordHash(): string | null {
    return this._passwordHash;
  }
  get refreshTokenHash(): string | null {
    return this._refreshTokenHash;
  }

  static create(params: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    passwordHash: string;
  }): User {
    return new User(
      params.id,
      params.fullName,
      params.email,
      params.phoneNumber,
      params.passwordHash,
      false,
      "",
      new Date(),
      false,
      null,
      null,
      "email",
    );
  }

  // Google OAuth sign-ups
  static createFromGoogle(params: {
    id: string;
    fullName: string;
    email: string;
    googleId: string;
  }): User {
    return new User(
      params.id,
      params.fullName,
      params.email,
      null,
      null,
      true,
      "",
      new Date(),
      false,
      null,
      params.googleId,
      "google",
    );
  }

  static reconstitute(params: {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    passwordHash: string | null;
    isVerified: boolean;
    referralCode: string;
    joinedDate: Date;
    isAdmin: boolean;
    refreshTokenHash: string | null;
    googleId: string | null;
    authProvider: "email" | "google";
  }): User {
    return new User(
      params.id,
      params.fullName,
      params.email,
      params.phoneNumber,
      params.passwordHash,
      params.isVerified,
      params.referralCode,
      params.joinedDate,
      params.isAdmin,
      params.refreshTokenHash,
      params.googleId,
      params.authProvider,
    );
  }

  markVerified(): User {
    return User.reconstitute({ ...this.toProps(), isVerified: true });
  }
  setRefreshTokenHash(hash: string | null): User {
    return User.reconstitute({ ...this.toProps(), refreshTokenHash: hash });
  }
  setPasswordHash(hash: string | null): User {
    return User.reconstitute({ ...this.toProps(), passwordHash: hash });
  }
  setGoogleId(googleId: string): User {
    return User.reconstitute({
      ...this.toProps(),
      googleId,
      authProvider: "google",
    });
  }
  isGoogleUser(): boolean {
    return this.authProvider === "google";
  }

  private toProps(): {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    passwordHash: string | null;
    isVerified: boolean;
    referralCode: string;
    joinedDate: Date;
    isAdmin: boolean;
    refreshTokenHash: string | null;
    googleId: string | null;
    authProvider: "email" | "google";
  } {
    return {
      id: this.id,
      fullName: this.fullName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      passwordHash: this._passwordHash,
      isVerified: this.isVerified,
      referralCode: this.referralCode,
      joinedDate: this.joinedDate,
      isAdmin: this.isAdmin,
      refreshTokenHash: this._refreshTokenHash,
      googleId: this.googleId,
      authProvider: this.authProvider,
    };
  }
}
