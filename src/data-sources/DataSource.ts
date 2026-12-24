export interface DataSource<TRawData, TParams> {
  getData(params: TParams): Promise<TRawData[]>
}